"""Exercise capped crawl extension against local page fixtures and isolated SQLite."""

import asyncio
from collections.abc import Iterator
from pathlib import Path
from typing import Any

import httpx
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from sentinelseo.crawl import fetcher
from sentinelseo.crawl.parser import parse_html
from sentinelseo.db.migrate import run_migrations
from sentinelseo.db.models import URL, Client, Crawl, Issue, Resource
from sentinelseo.web import api, crawl_checkpoint

SITE = "http://localhost:8080"


def test_extension_redirect_does_not_fetch_saved_page() -> None:
    requested: list[str] = []

    def handle(request: httpx.Request) -> httpx.Response:
        requested.append(str(request.url))
        return httpx.Response(302, headers={"location": "/saved"})

    async def request_alias() -> None:
        crawler = fetcher.Crawler(render=False)
        crawler._skip_page_requests = {SITE + "/saved"}
        async with httpx.AsyncClient(transport=httpx.MockTransport(handle)) as client:
            response = await crawler.fetch_raw(client, SITE + "/alias", guard_page_redirects=True)
            assert response is None

    asyncio.run(request_alias())
    assert requested and set(requested) == {SITE + "/alias"}


@pytest.fixture  # type: ignore[untyped-decorator]
def extension_api(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch,
) -> Iterator[tuple[TestClient, sessionmaker[Session], list[str]]]:
    engine = create_engine(f"sqlite:///{tmp_path / 'audits.db'}")
    run_migrations(engine)
    maker = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    monkeypatch.setattr(api, "SessionLocal", maker)
    monkeypatch.setattr(crawl_checkpoint, "SessionLocal", maker)
    api.active_tasks.clear()
    fetched: list[str] = []

    async def no_probe(*args: Any, **kwargs: Any) -> None:
        return None

    async def resolve(_self: Any, _client: Any, url: str) -> str:
        return url

    async def fetch(
        _self: Any, url: str, depth: int, _client: Any, _browser: Any,
    ) -> tuple[Any, ...]:
        fetched.append(url)
        assert url.startswith(SITE + "/") or url == SITE, url
        links = (
            '<a href="/first">First</a><a href="/second">Second</a>'
            if url.rstrip("/") == SITE else ""
        )
        markup = f"<title>{url}</title><h1>Fixture</h1>{links}"
        row, images, structured = parse_html(
            url, markup, status=200, headers={"content-type": "text/html"},
        )
        row.depth = depth
        return row, [], images, structured, markup, None, None, None

    async def enrich(*args: Any) -> tuple[str, dict[str, Any], dict[str, Any], dict[str, Any]]:
        return "", {}, {}, {"status": 404, "content": "", "links": [], "has_h1": False}

    def reject_unexpected_network(*args: Any, **kwargs: Any) -> Any:
        raise AssertionError("Real network requests are forbidden in this test")

    monkeypatch.setattr(fetcher.Crawler, "probe_ai_access", no_probe)
    monkeypatch.setattr(fetcher.Crawler, "_resolve_seed", resolve)
    monkeypatch.setattr(fetcher.Crawler, "crawl_url", fetch)
    monkeypatch.setattr(fetcher.Crawler, "fetch_raw", reject_unexpected_network)
    monkeypatch.setattr(api, "_enrich_site", enrich)
    monkeypatch.setattr("sentinelseo.agentic.run_agentic_audit", no_probe)

    with TestClient(api.app) as http:
        yield http, maker, fetched
    api.active_tasks.clear()
    engine.dispose()


def _config() -> dict[str, Any]:
    return {
        "concurrency": 1, "js_render": False, "discover_sitemap": False,
        "robots_mode": "ignore", "crawl_external": False, "crawl_css": False,
        "crawl_js": False, "crawl_media": False, "crawl_images": False,
        "max_depth": 5,
    }


def _rows(http: TestClient, crawl_id: int) -> list[dict[str, Any]]:
    response = http.get(f"/api/urls/{crawl_id}")
    assert response.status_code == 200
    return response.json()  # type: ignore[no-any-return]


def test_limit_preserves_queue_then_extends_same_audit(
    extension_api: tuple[TestClient, sessionmaker[Session], list[str]],
) -> None:
    http, _, fetched = extension_api
    client = http.post("/api/clients", json={"name": "Fixture", "base_url": SITE + "/"})
    client.raise_for_status()
    started = http.post("/api/audit/start", json={
        "client_id": client.json()["id"], "max_pages": 1, **_config(), "concurrency": 4,
    })
    started.raise_for_status()
    crawl_id = started.json()["crawl_id"]
    status_path = f"/api/audit/status/{crawl_id}"
    continue_path = f"/api/audit/extend/{crawl_id}"
    limited = http.get(status_path).json()
    assert limited["phase"] == "limited", limited
    assert limited["extendable"] is True
    assert limited["pending"] == 2
    assert limited["processed"] == limited["url_count"] == 1
    assert len(fetched) == 1
    first_id = _rows(http, crawl_id)[0]["id"]

    api.active_tasks.clear()
    assert http.get(status_path).json()["pending"] == 2
    for _ in range(2):
        response = http.post(continue_path, json={"urls": [], "additional_pages": 1})
        assert response.status_code == 200, response.text
        assert response.json()["crawl_id"] == crawl_id
    rows = _rows(http, crawl_id)
    assert len(rows) == 3
    assert first_id in {row["id"] for row in rows}
    assert sorted(url.rstrip("/") for url in fetched) == [
        SITE, SITE + "/first", SITE + "/second",
    ]
    assert http.get(status_path).json()["phase"] == "complete"


def test_extend_legacy_limit_skips_saved_urls_and_preserves_rows(
    extension_api: tuple[TestClient, sessionmaker[Session], list[str]],
) -> None:
    http, maker, fetched = extension_api
    with maker.begin() as db:
        client = Client(name="Legacy fixture", base_url=SITE + "/", connection_method="url_only")
        db.add(client)
        db.flush()
        crawl = Crawl(
            client_id=client.id, target_url=SITE + "/", run_state="complete",
            config={**_config(), "max_pages": 500},
            discovered_count=3961, processed_count=3961, completed_count=500, url_count=500,
        )
        db.add(crawl)
        db.flush()
        crawl_id = crawl.id
        old = URL(
            crawl_id=crawl_id, address=SITE + "/", title="Original data", status=200,
        )
        db.add(old)
        db.add_all([
            URL(crawl_id=crawl_id, address=f"{SITE}/existing-{i}", title=f"Saved {i}", status=200)
            for i in range(1, 500)
        ])
        db.flush()
        old_id = old.id
        issue = Issue(
            crawl_id=crawl_id, check_id="LEGACY-FIXTURE", severity="Low",
            tier="FLAG", affected_url_ids=[old_id], evidence={}, status="ignored",
        )
        db.add(issue)
        db.add(Resource(crawl_id=crawl_id, url=SITE + "/style.css", type="css"))
        db.flush()
        issue_id = issue.id

    before = http.get(f"/api/audit/status/{crawl_id}").json()
    assert before["extendable"] is True
    assert before["limit_reached"] is True
    foreign = http.post(f"/api/audit/extend/{crawl_id}", json={
        "urls": ["https://unrelated.test/"], "additional_pages": 2,
    })
    assert 400 <= foreign.status_code < 500
    assert fetched == []
    response = http.post(f"/api/audit/extend/{crawl_id}", json={
        "urls": [
            SITE + "/", SITE + "/existing-100", SITE + "/first", SITE + "/first#repeat",
            SITE + "/second",
        ],
        "additional_pages": 2,
    })
    assert response.status_code == 200, response.text
    assert response.json()["crawl_id"] == crawl_id
    assert sorted(fetched) == [SITE + "/first", SITE + "/second"]
    rows = _rows(http, crawl_id)
    assert len(rows) == 502
    assert next(row for row in rows if row["id"] == old_id)["title"] == "Original data"
    status = http.get(f"/api/audit/status/{crawl_id}").json()
    assert status["phase"] == "complete"
    assert status["discovered"] == status["processed"] == status["url_count"] == 502
    assert status["extendable"] is True
    assert status["limit_reached"] is False
    later = http.post(f"/api/audit/extend/{crawl_id}", json={
        "urls": [SITE + "/second", SITE + "/third"], "additional_pages": 1,
    })
    assert later.status_code == 200, later.text
    assert later.json()["crawl_id"] == crawl_id
    assert sorted(fetched) == [SITE + "/first", SITE + "/second", SITE + "/third"]
    assert len(_rows(http, crawl_id)) == 503
    with maker() as db:
        retained = db.get(Issue, issue_id)
        assert retained is not None
        assert retained.affected_url_ids == [old_id]
        assert retained.status == "ignored"
        assert db.query(Resource).filter_by(crawl_id=crawl_id, url=SITE + "/style.css").count() == 1
