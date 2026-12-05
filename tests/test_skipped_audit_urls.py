"""Loopback-only integration tests of skipped URLs and selective retries."""

import os
import subprocess
import sys
from collections import Counter
from collections.abc import Iterator
from contextlib import contextmanager, suppress
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Condition, Event, Thread
from time import monotonic, sleep
from typing import Any
from urllib.parse import urlsplit

import httpx
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from sentinelseo.crawl.models import UrlRenderDiffRow, URLRow
from sentinelseo.crawl.outcomes import CrawlSkip
from sentinelseo.crawl.parser import parse_html
from sentinelseo.db.migrate import run_migrations
from sentinelseo.db.models import URL, Client, Crawl
from sentinelseo.db.session import set_current_owner
from sentinelseo.web import api, crawl_checkpoint

SITE = "http://127.0.0.1:8080"

API_PROCESS = """
import socket
import sys
from pathlib import Path

import httpx
import uvicorn

from sentinelseo.web import api

send = httpx.AsyncClient._send_single_request

async def only_fixture(client, request):
    if (request.url.scheme, request.url.host, request.url.port) != ("http", "127.0.0.1", 8080):
        print(f"UNEXPECTED OUTBOUND: {request.url}", file=sys.stderr, flush=True)
        raise AssertionError("Only the local test site may be fetched")
    return await send(client, request)

async def skip_agentic_probe(*args, **kwargs):
    pass

httpx.AsyncClient._send_single_request = only_fixture
api._save_agentic_audit = skip_agentic_probe

with socket.socket() as listener:
    listener.bind(("127.0.0.1", 0))
    Path(sys.argv[1]).write_text(str(listener.getsockname()[1]), encoding="ascii")
    uvicorn.Server(uvicorn.Config(api.app, log_level="warning")).run(sockets=[listener])
"""


class FixtureSite:
    def __init__(self) -> None:
        self.allow_slow = Event()
        self.request_changed = Condition()
        self.requests: Counter[str] = Counter()

    def count(self, path: str) -> int:
        with self.request_changed:
            return self.requests[path]

    def wait_for(self, path: str, count: int) -> bool:
        with self.request_changed:
            return self.request_changed.wait_for(lambda: self.requests[path] >= count, timeout=5)


@pytest.fixture  # type: ignore[untyped-decorator]
def fixture_site(monkeypatch: pytest.MonkeyPatch) -> Iterator[FixtureSite]:
    state = FixtureSite()
    attempted_outbound: list[str] = []
    send = httpx.AsyncClient.send

    async def loopback_send(
        client: httpx.AsyncClient, request: httpx.Request, **kwargs: Any,
    ) -> httpx.Response:
        if (request.url.scheme, request.url.host, request.url.port) != ("http", "127.0.0.1", 8080):
            attempted_outbound.append(str(request.url))
            raise AssertionError(f"Only the local test site may be fetched: {request.url}")
        return await send(client, request, **kwargs)

    monkeypatch.setattr(httpx.AsyncClient, "send", loopback_send)
    monkeypatch.setenv("NO_PROXY", "localhost,127.0.0.1")

    class Handler(BaseHTTPRequestHandler):
        def finish_response(self, status: int, content_type: str, body: bytes) -> None:
            with suppress(BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                self.send_response(status)
                self.send_header("Content-Type", content_type)
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                if self.command != "HEAD":
                    self.wfile.write(body)

        def do_GET(self) -> None:  # noqa: N802
            path = urlsplit(self.path).path
            with state.request_changed:
                state.requests[path] += 1
                state.request_changed.notify_all()
            if path == "/robots.txt":
                self.finish_response(200, "text/plain", b"User-agent: *\nDisallow: /blocked\n")
                return
            if path == "/":
                self.finish_response(
                    200,
                    "text/html",
                    b'<title>Original page</title><a href="/slow">Slow</a><a href="/blocked">Blocked</a>',
                )
                return
            if path == "/slow":
                state.allow_slow.wait(timeout=10)
                self.finish_response(
                    200, "text/html", b'<title>Recovered page</title><a href="/unselected">Unselected</a>',
                )
                return
            self.finish_response(404, "text/html", b"<title>Not found</title>")

        def do_HEAD(self) -> None:  # noqa: N802
            self.do_GET()

        def log_message(self, _format: str, *args: Any) -> None:
            pass

    server = ThreadingHTTPServer(("127.0.0.1", 8080), Handler)
    thread = Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield state
    finally:
        state.allow_slow.set()
        server.shutdown()
        server.server_close()
        thread.join(timeout=3)
        assert attempted_outbound == []


@contextmanager
def _app(
    db_path: Path, monkeypatch: pytest.MonkeyPatch, *, initialize: bool,
) -> Iterator[tuple[TestClient, sessionmaker[Session]]]:
    engine = create_engine(f"sqlite:///{db_path}")
    if initialize:
        run_migrations(engine)
    maker = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    with monkeypatch.context() as patch:
        patch.setattr(api, "SessionLocal", maker)
        patch.setattr(crawl_checkpoint, "SessionLocal", maker)

        async def disable_agentic_probe(*args: Any, **kwargs: Any) -> None:
            # Agentic site-level probes are unrelated to attempts for the page
            # frontier and may otherwise perform DNS checks outside the fixture.
            return None

        patch.setattr(api, "_save_agentic_audit", disable_agentic_probe)
        api.active_tasks.clear()
        set_current_owner("")
        try:
            with TestClient(api.app) as http:
                yield http, maker
        finally:
            api.active_tasks.clear()
            engine.dispose()


@contextmanager
def _process(db_path: Path, run: str) -> Iterator[tuple[httpx.Client, int]]:
    pytest.importorskip("uvicorn")
    endpoint = db_path.with_name(f"{run}.port")
    log = db_path.with_name(f"{run}.log")
    env = {
        **os.environ,
        "PYTHONPATH": os.pathsep.join([str(Path(__file__).parents[1] / "src"), *sys.path]),
        "SCRAWLY_DB_PATH": str(db_path),
        "SCRAWLY_REQUIRE_AUTHZ": "",
        "NO_PROXY": "127.0.0.1,localhost",
    }
    with log.open("wb") as stream, subprocess.Popen(
        [sys.executable, "-c", API_PROCESS, str(endpoint)],
        env=env, stdout=stream, stderr=subprocess.STDOUT,
    ) as process:
        try:
            ready_by = monotonic() + 30
            while process.poll() is None and monotonic() < ready_by:
                try:
                    port = int(endpoint.read_text(encoding="ascii"))
                except (FileNotFoundError, ValueError):
                    sleep(0.05)
                    continue
                with httpx.Client(
                    base_url=f"http://127.0.0.1:{port}", timeout=3, trust_env=False,
                ) as http:
                    try:
                        http.get("/api/crawls").raise_for_status()
                    except httpx.ConnectError:
                        sleep(0.05)
                        continue
                    yield http, process.pid
                    return
            pytest.fail(f"Local API process did not start:\n{log.read_text(encoding='utf-8')}")
        finally:
            if process.poll() is None:
                process.terminate()
                try:
                    process.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    process.kill()
                    process.wait(timeout=5)
            assert "UNEXPECTED OUTBOUND" not in log.read_text(encoding="utf-8")


def _crawl_config(max_pages: int, timeout: float) -> dict[str, Any]:
    return {
        "max_pages": max_pages,
        "max_depth": 3,
        "concurrency": 1,
        "js_render": False,
        "discover_sitemap": False,
        "robots_mode": "respect",
        "respect_robots": True,
        "response_timeout_s": timeout,
        "crawl_external": False,
        "crawl_css": False,
        "crawl_js": False,
        "crawl_images": False,
        "crawl_media": False,
    }


def _start(http: httpx.Client, max_pages: int, *, timeout: float = 0.25) -> int:
    client = http.post("/api/clients", json={"name": "Loopback fixture", "base_url": SITE + "/"})
    client.raise_for_status()
    result = http.post("/api/audit/start", json={
        "client_id": client.json()["id"],
        **_crawl_config(max_pages, timeout),
    })
    result.raise_for_status()
    return int(result.json()["crawl_id"])


def _get(http: httpx.Client, path: str) -> Any:
    response = http.get(path)
    response.raise_for_status()
    return response.json()


def _await_finish(http: httpx.Client, status_path: str) -> dict[str, Any]:
    deadline = monotonic() + 25
    status = _get(http, status_path)
    while status["phase"] not in {"complete", "limited", "failed", "interrupted"}:
        if monotonic() >= deadline:
            pytest.fail(f"Local audit did not finish: {status}")
        sleep(0.05)
        status = _get(http, status_path)
    return dict(status)


def test_skips_survive_restart_and_selected_retry_updates_same_audit(
    tmp_path: Path, fixture_site: FixtureSite,
) -> None:
    db_path = tmp_path / "skipped.db"
    with _process(db_path, "started") as (http, original_pid):
        crawl_id = _start(http, max_pages=10)
        skips_path = f"/api/audit/skipped/{crawl_id}"
        rows_path = f"/api/urls/{crawl_id}"
        status_path = f"/api/audit/status/{crawl_id}"
        status = _await_finish(http, status_path)
        assert status["phase"] == "complete", status
        first_rows = _get(http, rows_path)
        assert [(row["address"], row["title"]) for row in first_rows] == [
            (SITE + "/", "Original page"),
        ]
        before = _get(http, skips_path)
        assert before["pending_count"] == 0
        assert before["skipped_count"] == 2
        assert before["reasons"] == ["robots_blocked", "timeout"]
        filtered = _get(http, skips_path + "?reason=timeout")
        assert filtered["skipped_count"] == 1
        assert [row["url"] for row in filtered["skipped"]] == [SITE + "/slow"]
        beyond = _get(http, skips_path + "?reason=timeout&skipped_offset=100")
        assert beyond["skipped"] == []
        assert beyond["skipped_count"] == 1
        assert {row["url"]: row["reason"] for row in before["skipped"]} == {
            SITE + "/slow": "timeout",
            SITE + "/blocked": "robots_blocked",
        }
        for row in before["skipped"]:
            assert datetime.fromisoformat(row["attempted_at"]).utcoffset() is not None
            assert not row["retry_pending"]

    # Start an independent API process after the original one has exited.
    with _process(db_path, "restarted") as (restarted, restarted_pid):
        assert restarted_pid != original_pid
        assert _get(restarted, skips_path) == before
        assert _get(restarted, rows_path) == first_rows
        original_requests = fixture_site.count("/")
        slow_requests = fixture_site.count("/slow")
        previous_blocked = next(row for row in before["skipped"] if row["url"].endswith("/blocked"))
        assert original_requests > 0
        assert slow_requests > 0
        assert fixture_site.count("/blocked") == 0
        fixture_site.allow_slow.set()
        retried = restarted.post(
            f"/api/audit/retry/{crawl_id}",
            json={"urls": [SITE + "/slow", SITE + "/blocked"]},
        )
        retried.raise_for_status()
        assert retried.json()["crawl_id"] == crawl_id
        assert retried.json()["queued"] == 2
        assert _await_finish(restarted, status_path)["phase"] == "complete"
        after = _get(restarted, skips_path)
        assert after["pending_count"] == 0
        assert [(row["url"], row["reason"]) for row in after["skipped"]] == [
            (SITE + "/blocked", "robots_blocked"),
        ]
        blocked = after["skipped"][0]
        assert datetime.fromisoformat(blocked["attempted_at"]) > datetime.fromisoformat(
            previous_blocked["attempted_at"],
        )
        assert not blocked["retry_pending"]
        rows = {row["address"]: row for row in _get(restarted, rows_path)}
        assert set(rows) == {SITE + "/", SITE + "/slow"}
        assert rows[SITE + "/"]["id"] == first_rows[0]["id"]
        assert rows[SITE + "/slow"]["title"] == "Recovered page"
        assert fixture_site.count("/") == original_requests
        assert fixture_site.count("/slow") == slow_requests + 1
        assert fixture_site.count("/blocked") == fixture_site.count("/unselected") == 0


def test_page_limit_leaves_unattempted_urls_pending(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, fixture_site: FixtureSite,
) -> None:
    with _app(tmp_path / "pending.db", monkeypatch, initialize=True) as (http, _maker):
        crawl_id = _start(http, max_pages=1)
        status = _get(http, f"/api/audit/status/{crawl_id}")
        assert status["phase"] == "limited", status
        result = _get(http, f"/api/audit/skipped/{crawl_id}")
        assert result["pending_count"] >= 1
        assert all(row["url"] != SITE + "/slow" for row in result["skipped"])
        assert fixture_site.count("/slow") == fixture_site.count("/blocked") == 0


def test_terminated_retry_resumes_only_its_durable_selection(
    tmp_path: Path, fixture_site: FixtureSite,
) -> None:
    db_path = tmp_path / "interrupted.db"
    with _process(db_path, "started") as (http, original_pid):
        crawl_id = _start(http, max_pages=10, timeout=1)
        skips_path = f"/api/audit/skipped/{crawl_id}"
        status_path = f"/api/audit/status/{crawl_id}"
        rows_path = f"/api/urls/{crawl_id}"
        assert _await_finish(http, status_path)["phase"] == "complete"
        initial = {row["url"]: row for row in _get(http, skips_path)["skipped"]}
        assert initial[SITE + "/slow"]["reason"] == "timeout"
        assert initial[SITE + "/blocked"]["reason"] == "robots_blocked"
        root_count = fixture_site.count("/")
        next_slow_request = fixture_site.count("/slow") + 1
        scheduled = http.post(f"/api/audit/retry/{crawl_id}", json={"urls": [SITE + "/slow"]})
        scheduled.raise_for_status()
        assert scheduled.json()["queued"] == 1
        assert fixture_site.wait_for("/slow", next_slow_request)
        # Exiting the context forcibly terminates the process while the fixture
        # still holds the response to the selected URL open.

    fixture_site.allow_slow.set()
    with _process(db_path, "restarted") as (http, restarted_pid):
        assert restarted_pid != original_pid
        assert _get(http, status_path)["phase"] == "interrupted"
        retained = {row["url"]: row for row in _get(http, skips_path)["skipped"]}
        assert retained[SITE + "/slow"] == {**initial[SITE + "/slow"], "retry_pending": True}
        assert retained[SITE + "/blocked"] == initial[SITE + "/blocked"]
        response = http.post(f"/api/audit/resume/{crawl_id}")
        response.raise_for_status()
        assert response.json()["crawl_id"] == crawl_id
        assert _await_finish(http, status_path)["phase"] == "complete"
        assert _get(http, skips_path)["skipped"] == [initial[SITE + "/blocked"]]
        assert {row["address"] for row in _get(http, rows_path)} == {SITE + "/", SITE + "/slow"}
        assert fixture_site.count("/") == root_count
        assert fixture_site.count("/slow") == next_slow_request + 1
        assert fixture_site.count("/blocked") == fixture_site.count("/unselected") == 0


def test_retry_after_interrupted_ordinary_audit_preserves_pending_frontier(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, fixture_site: FixtureSite,
) -> None:
    root = SITE + "/"
    slow = SITE + "/slow"
    pending = SITE + "/unselected"
    with _app(tmp_path / "interrupted-ordinary.db", monkeypatch, initialize=True) as (http, maker):
        with maker() as db:
            client = Client(name="Interrupted fixture", base_url=root, connection_method="url_only")
            db.add(client)
            db.flush()
            audit = Crawl(
                client_id=client.id, target_url=root, run_state="running",
                config=_crawl_config(10, 2.0),
            )
            db.add(audit)
            db.flush()
            crawl_id = int(audit.id)
            db.commit()

        def persist_root(
            db: Session, row: URLRow, _diffs: list[UrlRenderDiffRow],
        ) -> bool:
            db.add(URL(crawl_id=crawl_id, address=row.address, status=row.status, title=row.title))
            return True

        # Record the same durable state an ordinary worker left at the instant
        # it was terminated: one saved page, one failure and one pending page.
        storage = crawl_checkpoint.CheckpointStore(crawl_id, persist_root)
        markup = '<title>Original page</title><a href="/slow">Slow</a><a href="/unselected">Next</a>'
        page, images, structured = parse_html(
            root, markup, status=200, headers={"content-type": "text/html"},
        )
        storage.record(None, None, [(root, 0)], root)
        storage.record(root, (page, [], images, structured), [(slow, 1), (pending, 1)], root)
        storage.record(slow, None, [], root, skip=CrawlSkip("timeout"))

        status_path = f"/api/audit/status/{crawl_id}"
        rows_path = f"/api/urls/{crawl_id}"
        skips_path = f"/api/audit/skipped/{crawl_id}"
        assert _get(http, status_path)["phase"] == "interrupted"
        initial = _get(http, skips_path)
        assert initial["pending_count"] == 1
        assert initial["pending_urls"] == [pending]
        assert initial["retry_allowed"] is True
        assert [(row["url"], row["reason"]) for row in initial["skipped"]] == [(slow, "timeout")]
        root_id = _get(http, rows_path)[0]["id"]

        fixture_site.allow_slow.set()
        retry = http.post(f"/api/audit/retry/{crawl_id}", json={"urls": [slow]})
        retry.raise_for_status()
        assert retry.json() == {"crawl_id": crawl_id, "queued": 1}
        status = _get(http, status_path)
        assert status["phase"] == "interrupted"
        assert status["resumable"] is True
        remaining = _get(http, skips_path)
        assert remaining["pending_count"] == 1
        assert remaining["pending_urls"] == [pending]
        assert remaining["skipped"] == []
        rows = {row["address"]: row for row in _get(http, rows_path)}
        assert set(rows) == {root, slow}
        assert rows[root]["id"] == root_id
        assert rows[slow]["title"] == "Recovered page"
        assert fixture_site.count("/slow") == 1
        assert fixture_site.count("/") == fixture_site.count("/unselected") == 0
