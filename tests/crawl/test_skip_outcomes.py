import asyncio
from collections.abc import Callable
from types import SimpleNamespace
from typing import Any, cast
from unittest.mock import AsyncMock

import httpx
import pytest
from playwright.async_api import Page, Route
from tenacity import wait_none

from sentinelseo.crawl import fetcher
from sentinelseo.crawl.outcomes import CrawlSkip

SITE = "http://localhost:8080"


@pytest.fixture  # type: ignore[untyped-decorator]
def run_fixture(
    monkeypatch: pytest.MonkeyPatch,
) -> Callable[..., tuple[list[str], dict[str, CrawlSkip | None]]]:
    real_client = httpx.AsyncClient
    monkeypatch.setattr(
        fetcher.Crawler, "fetch_raw", fetcher.Crawler.fetch_raw.retry_with(wait=wait_none())
    )

    async def no_probe(*args: Any) -> None:
        pass

    monkeypatch.setattr(fetcher.Crawler, "probe_ai_access", no_probe)

    def run(
        handle: Callable[[httpx.Request], httpx.Response], **options: Any,
    ) -> tuple[list[str], dict[str, CrawlSkip | None]]:
        requested: list[str] = []
        attempts: dict[str, CrawlSkip | None] = {}

        def track(request: httpx.Request) -> httpx.Response:
            assert request.url.netloc == b"localhost:8080"
            requested.append(request.url.path)
            return handle(request)

        def client(**kwargs: Any) -> httpx.AsyncClient:
            return real_client(transport=httpx.MockTransport(track), **kwargs)

        def save(
            address: str | None,
            result: fetcher.CrawlPage | None,
            discoveries: list[tuple[str, int]],
            skip: CrawlSkip | None,
        ) -> None:
            if address is not None:
                attempts[address.removeprefix(SITE)] = skip

        monkeypatch.setattr(httpx, "AsyncClient", client)
        crawler = fetcher.Crawler(
            render=False, concurrency=2, discover_sitemap=False,
            crawl_external=False, max_page_size_kb=1,
            respect_robots=options.pop("respect_robots", True),
        )
        asyncio.run(crawler.crawl_site(SITE + "/", outcome_checkpoint=save, **options))
        return requested, attempts

    return run


def test_records_distinct_reasons_for_skipped_documents(
    run_fixture: Callable[..., tuple[list[str], dict[str, CrawlSkip | None]]],
) -> None:
    def handle(req: httpx.Request) -> httpx.Response:
        path = req.url.path
        if path == "/robots.txt":
            return httpx.Response(200, text="User-agent: *\nDisallow: /blocked\n")
        if path == "/":
            paths = ["/ok", "/blocked", "/slow", "/down", "/media", "/big", "/offsite",
                     "/alias-to-blocked"]
            return httpx.Response(200, text="".join(f'<a href="{p}">{p}</a>' for p in paths))
        if path == "/slow":
            raise httpx.ReadTimeout("too slow")
        if path == "/down":
            raise httpx.ConnectError("unavailable")
        if path == "/offsite":
            return httpx.Response(302, headers={"location": "https://outside.invalid/page"})
        if path == "/alias-to-blocked":
            return httpx.Response(307, headers={"location": "/blocked"})
        if path == "/media":
            return httpx.Response(200, headers={"content-type": "audio/mpeg"}, content=b"audio")
        if path == "/big":
            return httpx.Response(200, text="x" * 2048)
        return httpx.Response(200, text="content")

    requested, attempts = run_fixture(handle)
    assert attempts == {
        "/": None,
        "/ok": None,
        "/blocked": CrawlSkip("robots_blocked"),
        "/slow": CrawlSkip("timeout", {"error": "ReadTimeout"}),
        "/down": CrawlSkip("connection_error", {"error": "ConnectError"}),
        "/media": CrawlSkip("unsupported_content_type", {
            "status_code": 200, "content_type": "audio/mpeg",
        }),
        "/big": CrawlSkip("size_limit", {
            "status_code": 200, "size_bytes": 2048, "limit_bytes": 1024,
        }),
        "/offsite": CrawlSkip("external_redirect", {
            "status_code": 302, "location": "https://outside.invalid/page",
        }),
        "/alias-to-blocked": CrawlSkip("robots_blocked", {
            "status_code": 307, "location": SITE + "/blocked",
        }),
    }
    assert "/blocked" not in requested
    assert requested.count("/slow") == 3
    assert requested.count("/offsite") == 1


def test_selected_retry_rechecks_robots_and_never_fetches_saved_page(
    run_fixture: Callable[..., tuple[list[str], dict[str, CrawlSkip | None]]],
) -> None:
    def handle(req: httpx.Request) -> httpx.Response:
        path = req.url.path
        if path == "/robots.txt":
            return httpx.Response(200, text="User-agent: *\nDisallow: /blocked\n")
        if path == "/alias":
            return httpx.Response(302, headers={"location": "/saved"})
        assert path == "/slow"
        return httpx.Response(200, text='<a href="/new">New</a><a href="/saved">Saved</a>')

    pending = [(SITE + "/slow", 1), (SITE + "/alias", 1), (SITE + "/blocked", 1)]
    requested, attempts = run_fixture(
        handle, pending=pending, resolved_start_url=SITE + "/", retry_only=True,
        skip_addresses={SITE + "/saved"}, respect_robots=False,
    )
    assert set(requested) == {"/robots.txt", "/alias", "/slow"}
    assert attempts == {"/alias": None, "/slow": None, "/blocked": CrawlSkip("robots_blocked")}



@pytest.mark.parametrize("robots_status", [404, 410, 503])  # type: ignore[untyped-decorator]
def test_retry_does_not_assume_unavailable_robots_allows_crawling(
    run_fixture: Callable[..., tuple[list[str], dict[str, CrawlSkip | None]]],
    robots_status: int,
) -> None:
    def handle(req: httpx.Request) -> httpx.Response:
        if req.url.path == "/robots.txt":
            return httpx.Response(robots_status)
        return httpx.Response(200, text="the formerly forbidden page")

    requested, attempts = run_fixture(
        handle, pending=[(SITE + "/was-blocked", 1)],
        resolved_start_url=SITE + "/", retry_only=True,
    )
    if robots_status == 503:
        assert set(requested) == {"/robots.txt"}
        assert attempts == {"/was-blocked": CrawlSkip("robots_blocked", {
            "error": "RobotsUnavailable", "robots_status_code": 503,
        })}
    else:
        assert set(requested) == {"/robots.txt", "/was-blocked"}
        assert attempts == {"/was-blocked": None}



def test_blocked_seed_is_recorded_without_fetching_page(
    run_fixture: Callable[..., tuple[list[str], dict[str, CrawlSkip | None]]],
) -> None:
    def handle(req: httpx.Request) -> httpx.Response:
        assert req.url.path == "/robots.txt"
        return httpx.Response(200, text="User-agent: *\nDisallow: /\n")

    requested, attempts = run_fixture(handle)
    assert requested == ["/robots.txt"]
    assert attempts == {"/": CrawlSkip("robots_blocked")}


def test_retry_render_reuses_page_bytes_and_rejects_resource_redirects() -> None:
    async def render() -> None:
        crawler = fetcher.Crawler(render=False)
        crawler._skip_page_requests = {SITE + "/saved"}
        main_frame = object()
        install = AsyncMock()
        page = cast(Page, SimpleNamespace(main_frame=main_frame, context=SimpleNamespace(route=install)))
        address = SITE + "/selected"
        document = httpx.Response(200, text="selected document")
        await crawler._route_retry_document(page, address, document)
        _, guard = install.call_args.args

        def route(url: str, *, navigation: bool, frame: object) -> SimpleNamespace:
            req = SimpleNamespace(url=url, method="GET", frame=frame,
                                  is_navigation_request=lambda: navigation)
            return SimpleNamespace(
                request=req, abort=AsyncMock(), fulfill=AsyncMock(),
                fetch=AsyncMock(return_value=SimpleNamespace(status=302)),
            )

        selected = route(address, navigation=True, frame=main_frame)
        await guard(cast(Route, selected))
        selected.fulfill.assert_awaited_once()
        selected.fetch.assert_not_awaited()

        old_page = route(SITE + "/saved", navigation=False, frame=main_frame)
        await guard(cast(Route, old_page))
        old_page.abort.assert_awaited_once()
        old_page.fetch.assert_not_awaited()

        frame = route(SITE + "/unselected", navigation=True, frame=object())
        await guard(cast(Route, frame))
        frame.abort.assert_awaited_once()
        frame.fetch.assert_not_awaited()

        asset = route(SITE + "/stylesheet", navigation=False, frame=main_frame)
        await guard(cast(Route, asset))
        asset.fetch.assert_awaited_once_with(max_redirects=0, timeout=6000)
        asset.abort.assert_awaited_once()
        asset.fulfill.assert_not_awaited()

    asyncio.run(render())



def test_retry_follows_canonical_robots_redirect_and_uses_its_rules(
    run_fixture: Callable[..., tuple[list[str], dict[str, CrawlSkip | None]]],
) -> None:
    def handle(req: httpx.Request) -> httpx.Response:
        if req.url.path == "/robots.txt":
            return httpx.Response(301, headers={
                "location": "https://localhost:8080/static/robot-rules.txt",
            })
        if req.url.path == "/static/robot-rules.txt":
            assert req.url.scheme == "https"
            return httpx.Response(200, text="User-agent: *\nDisallow: /blocked\n")
        assert req.url.path == "/allowed"
        return httpx.Response(200, text="allowed page")

    requested, attempts = run_fixture(
        handle, pending=[(SITE + "/allowed", 1), (SITE + "/blocked", 1)],
        resolved_start_url=SITE + "/", retry_only=True,
    )
    assert requested == ["/robots.txt", "/static/robot-rules.txt", "/allowed"]
    assert attempts == {"/allowed": None, "/blocked": CrawlSkip("robots_blocked")}


@pytest.mark.parametrize("location", [  # type: ignore[untyped-decorator]
    "/saved/robots.txt", "/selected/robots.txt", "/discovered/rules.txt", "/not-robots",
    "/robots.txt",
    "http://example.invalid/robots.txt", "http://user:pass@localhost:8080/robots.txt",
])
def test_retry_does_not_follow_robots_redirect_to_protected_or_unrelated_url(
    run_fixture: Callable[..., tuple[list[str], dict[str, CrawlSkip | None]]],
    location: str,
) -> None:
    def handle(req: httpx.Request) -> httpx.Response:
        assert req.url.path == "/robots.txt" and not req.url.userinfo
        return httpx.Response(302, headers={"location": location})

    requested, attempts = run_fixture(
        handle, pending=[(SITE + "/selected/robots.txt", 1)],
        skip_addresses={SITE + "/saved/robots.txt"}, resolved_start_url=SITE + "/",
        visited={SITE + "/discovered/rules.txt"},
        retry_only=True,
    )
    assert requested == ["/robots.txt"]
    assert attempts == {"/selected/robots.txt": CrawlSkip("robots_blocked", {
        "error": "RobotsUnavailable", "robots_status_code": 302,
    })}
