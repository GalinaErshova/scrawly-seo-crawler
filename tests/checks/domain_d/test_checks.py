from dataclasses import dataclass
from typing import Optional

import pytest

from sentinelseo.audit.context import SiteContext
from sentinelseo.audit.runner import run_audit
from sentinelseo.checks.domain_d.checks import (
    check_D01,
    check_D02,
    check_D03,
    check_D04,
    check_D05,
    check_D06,
    check_D07,
    check_D08,
    check_D09,
    check_D10,
    check_D11,
    check_D12,
    check_D13,
    check_D14,
    check_D15,
    check_D16,
    check_D17,
    check_D18,
    check_D19,
    check_D20,
    check_D21,
)
from sentinelseo.checks.registry import CrawlContext
from sentinelseo.checks.tag_lengths import resolve_tag_lengths
from sentinelseo.crawl.models import URLRow
from sentinelseo.crawl.parser import parse_html


@dataclass
class MockRenderDiff:
    element: str
    state: str

def make_url_row(
    h1: Optional[list[str]] = None,
    h2: Optional[list[str]] = None,
    meta_desc: Optional[str] = None,
    status: int = 200,
    indexable: bool = True
) -> URLRow:
    return URLRow(
        address="http://test.com",
        status=status,
        redirect_chain=[],
        title=None,
        meta_desc=meta_desc,
        canonical=None,
        meta_robots=None,
        x_robots=None,
        h1=h1 or [],
        h2=h2 or [],
        h3=[],
        h4=[],
        h5=[],
        h6=[],
        word_count=0,
        content_hash="",
        near_dup_cluster="",
        ttfb=0.0,
        size=0,
        inlink_count=0,
        outlink_count=0,
        indexable=indexable,
        indexability_reason=None,
    )

# D01: Missing page title
def test_check_D01_positive() -> None:
    ctx = CrawlContext(url="http://test.com", title="", url_row=make_url_row())
    finding = check_D01(ctx)
    assert finding is not None
    assert finding.check_id == "D01"

def test_check_D01_negative() -> None:
    ctx = CrawlContext(url="http://test.com", title="Valid title", url_row=make_url_row())
    assert check_D01(ctx) is None

def test_check_D01_boundary() -> None:
    # whitespace title is missing
    ctx = CrawlContext(url="http://test.com", title="   ", url_row=make_url_row())
    assert check_D01(ctx) is not None

# D02 is deferred
def test_check_D02_returns_none() -> None:
    assert check_D02(CrawlContext(url="http://test.com")) is None

def test_title_checks_use_inclusive_character_range() -> None:
    for size, too_short, too_long in [(49, True, False), (50, False, False),
                                      (65, False, False), (66, False, True)]:
        ctx = CrawlContext(url="http://test.com", title=" " + "Ш" * size + " ")
        assert (check_D03(ctx) is not None) == too_long
        assert (check_D04(ctx) is not None) == too_short


# D05: Multiple title tags
def test_check_D05_positive() -> None:
    ctx = CrawlContext(url="http://test.com", raw_html="<title>T1</title><TITLE>T2</TITLE>")
    assert check_D05(ctx) is not None

def test_check_D05_negative() -> None:
    ctx = CrawlContext(url="http://test.com", raw_html="<title>T1</title>")
    assert check_D05(ctx) is None

def test_check_D05_boundary() -> None:
    ctx = CrawlContext(url="http://test.com", raw_html="")
    assert check_D05(ctx) is None

# D06: Title same as H1
def test_check_D06_positive() -> None:
    ctx = CrawlContext(url="http://test.com")
    assert check_D06(ctx) is None

def test_check_D06_negative() -> None:
    ctx = CrawlContext(url="http://test.com")
    assert check_D06(ctx) is None

# D07: Missing meta description
def test_check_D07_positive() -> None:
    ctx = CrawlContext(url="http://test.com", url_row=make_url_row(meta_desc=None))
    assert check_D07(ctx) is not None

def test_check_D07_negative() -> None:
    ctx = CrawlContext(url="http://test.com", url_row=make_url_row(meta_desc="Valid desc"))
    assert check_D07(ctx) is None

def test_check_D07_boundary() -> None:
    ctx = CrawlContext(url="http://test.com", url_row=make_url_row(meta_desc="", indexable=False))
    assert check_D07(ctx) is None # Not indexable -> no finding

# D08 is deferred
def test_check_D08_returns_none() -> None:
    assert check_D08(CrawlContext(url="http://test.com")) is None

def test_description_checks_use_inclusive_character_range() -> None:
    for size, too_short, too_long in [(129, True, False), (130, False, False),
                                      (160, False, False), (161, False, True)]:
        ctx = CrawlContext(url="http://test.com", url_row=make_url_row(meta_desc="я" * size))
        assert (check_D09(ctx) is not None) == too_short
        assert (check_D10(ctx) is not None) == too_long


@pytest.mark.parametrize("text", [None, "", "   "])
def test_empty_description_only_fires_missing_check(text: Optional[str]) -> None:
    ctx = CrawlContext(url="http://localhost:8080/", url_row=make_url_row(meta_desc=text))
    assert check_D07(ctx) is not None
    assert check_D09(ctx) is None
    assert check_D10(ctx) is None


# D11: Multiple meta descriptions
def test_check_D11_positive() -> None:
    ctx = CrawlContext(url="http://test.com", raw_html='<meta name="description" content="1"><meta name="description" content="2">')
    assert check_D11(ctx) is not None

def test_check_D11_negative() -> None:
    ctx = CrawlContext(url="http://test.com", raw_html='<meta name="description" content="1">')
    assert check_D11(ctx) is None

def test_check_D11_boundary() -> None:
    ctx = CrawlContext(url="http://test.com", raw_html='<meta name="Description" content="1">')
    assert check_D11(ctx) is None

# D12: Missing H1
def test_check_D12_positive() -> None:
    ctx = CrawlContext(url="http://test.com", url_row=make_url_row(h1=[]))
    assert check_D12(ctx) is not None

def test_check_D12_negative() -> None:
    ctx = CrawlContext(url="http://test.com", url_row=make_url_row(h1=["Title"]))
    assert check_D12(ctx) is None

def test_check_D12_boundary() -> None:
    ctx = CrawlContext(url="http://test.com", url_row=make_url_row(h1=[], status=404))
    assert check_D12(ctx) is None

# D13: Multiple H1s
def test_check_D13_positive() -> None:
    ctx = CrawlContext(url="http://test.com", url_row=make_url_row(h1=["One", "Two"]))
    assert check_D13(ctx) is not None

def test_check_D13_negative() -> None:
    ctx = CrawlContext(url="http://test.com", url_row=make_url_row(h1=["One"]))
    assert check_D13(ctx) is None

def test_check_D13_boundary() -> None:
    ctx = CrawlContext(url="http://test.com", url_row=make_url_row(h1=[]))
    assert check_D13(ctx) is None

# D14 is deferred
def test_check_D14_returns_none() -> None:
    assert check_D14(CrawlContext(url="http://test.com")) is None

# D15: Broken heading order
def test_check_D15_positive() -> None:
    ctx = CrawlContext(url="http://test.com", raw_html="<h2>H2</h2><h4>H4</h4>")
    assert check_D15(ctx) is not None

def test_check_D15_negative() -> None:
    ctx = CrawlContext(url="http://test.com", raw_html="<h2>H2</h2><h3>H3</h3>")
    assert check_D15(ctx) is None

def test_check_D15_boundary() -> None:
    ctx = CrawlContext(url="http://test.com", raw_html="<h1>H1</h1><h2>H2</h2>")
    assert check_D15(ctx) is None

# D16: Empty heading tags
def test_check_D16_positive() -> None:
    ctx = CrawlContext(url="http://test.com", url_row=make_url_row(h1=[" "], h2=["OK"]))
    assert check_D16(ctx) is not None

def test_check_D16_negative() -> None:
    ctx = CrawlContext(url="http://test.com", url_row=make_url_row(h1=["OK"]))
    assert check_D16(ctx) is None

def test_check_D16_boundary() -> None:
    ctx = CrawlContext(url="http://test.com", url_row=make_url_row(h1=[""], h2=[""]))
    assert check_D16(ctx) is not None

# D17: Title/description modified by JS
def test_check_D17_positive() -> None:
    ctx = CrawlContext(url="http://test.com", render_diffs=[MockRenderDiff("title", "modified")])
    assert check_D17(ctx) is not None

def test_check_D17_negative() -> None:
    ctx = CrawlContext(url="http://test.com", render_diffs=[MockRenderDiff("title", "unchanged")])
    assert check_D17(ctx) is None

def test_check_D17_boundary() -> None:
    ctx = CrawlContext(url="http://test.com", render_diffs=[MockRenderDiff("meta_desc", "created")])
    assert check_D17(ctx) is not None

# D18: Meta keywords tag present
def test_check_D18_positive() -> None:
    ctx = CrawlContext(url="http://test.com", raw_html='<meta name="keywords" content="spam">')
    assert check_D18(ctx) is not None

def test_check_D18_negative() -> None:
    ctx = CrawlContext(url="http://test.com", raw_html='<meta name="description" content="ok">')
    assert check_D18(ctx) is None

def test_check_D18_boundary() -> None:
    ctx = CrawlContext(url="http://test.com", raw_html='<meta name=\'keywords\' content="spam">')
    assert check_D18(ctx) is not None

# D19: Missing OG/Twitter tags
def test_check_D19_positive() -> None:
    ctx = CrawlContext(url="http://test.com", raw_html='<meta property="og:title" content="og">', url_row=make_url_row())
    assert check_D19(ctx) is not None # Missing og:image and og:description

def test_check_D19_negative() -> None:
    ctx = CrawlContext(
        url="http://test.com",
        raw_html='<meta property="og:title" content="og"><meta property="og:image" content="1"><meta property="og:description" content="1">',
        url_row=make_url_row()
    )
    assert check_D19(ctx) is None

def test_check_D19_boundary() -> None:
    # Not indexable -> None
    ctx = CrawlContext(
        url="http://test.com",
        raw_html='<meta property="og:title" content="og">',
        url_row=make_url_row(indexable=False)
    )
    assert check_D19(ctx) is None

# D20: Missing viewport meta
def test_check_D20_positive() -> None:
    ctx = CrawlContext(url="http://test.com", raw_html="<title>No viewport</title>", url_row=make_url_row())
    assert check_D20(ctx) is not None

def test_check_D20_negative() -> None:
    ctx = CrawlContext(
        url="http://test.com",
        raw_html='<meta name="viewport" content="width=device-width, initial-scale=1">',
        url_row=make_url_row()
    )
    assert check_D20(ctx) is None

def test_check_D20_boundary() -> None:
    ctx = CrawlContext(url="http://test.com", raw_html="<title>No viewport</title>", url_row=make_url_row(status=404))
    assert check_D20(ctx) is None

@pytest.mark.parametrize("level", range(1, 7))
def test_heading_ranges_are_opt_in_and_apply_to_every_heading(level: int) -> None:
    tag = f"h{level}"
    ctx = CrawlContext(url="http://localhost:8080/", url_row=make_url_row())
    setattr(ctx.url_row, tag, ["", "я", "аа", "ааа", "аааа", "а" * 100])
    assert check_D21(ctx) is None

    ctx.tag_lengths = resolve_tag_lengths({f"{tag}_min_chars": 2, f"{tag}_max_chars": 3})
    finding = check_D21(ctx)
    assert finding is not None
    assert finding.evidence["headings"] == [
        {"tag": tag, "position": pos, "chars": chars, "min_chars": 2, "max_chars": 3}
        for pos, chars in [(2, 1), (5, 4), (6, 100)]
    ]


def test_h1_counts_include_empty_elements_and_exclude_markup_in_scripts() -> None:
    html = "<!-- <h1>hidden</h1> --><script>'<h1>x</h1>'</script><H1></H1><h1>First</h1>"
    row, _, _ = parse_html("http://localhost:8080/", html)
    ctx = CrawlContext(url=row.address, url_row=row, raw_html=html)
    assert row.h1 == ["", "First"]
    assert check_D12(ctx) is None
    counted = check_D13(ctx)
    assert counted is not None and counted.evidence["count"] == 2
    assert check_D16(ctx) is not None


def test_audit_uses_profile_limits_without_modifying_input_pages() -> None:
    page = CrawlContext(url="http://localhost:8080/", title="123456",
                        url_row=make_url_row(h1=["A"], meta_desc="Short."))
    site = SiteContext(page.url, {page.url: page}, config={
        "title_min_chars": 0, "title_max_chars": 5, "description_min_chars": 0,
        "h1_min_chars": 2,
    })
    findings = {f.check_id: f for f in run_audit(site)}
    assert findings["D03"].evidence == {"chars": 6, "min_chars": 0, "max_chars": 5}
    assert findings["D03"].severity == "Info"
    assert "D09" not in findings and "D21" in findings
    site.config.clear()
    fresh = {f.check_id for f in run_audit(site)}
    assert "D03" not in fresh and "D21" not in fresh
    assert "D04" in fresh and "D09" in fresh
    assert page.tag_lengths["title_min_chars"] == 50


@pytest.mark.parametrize("invalid", [
    {"title_min_chars": -1}, {"description_max_chars": True}, {"h1_max_chars": 3.5},
    {"h6_min_chars": "4"}, {"h5_min_chars": 4, "h5_max_chars": 2},
])
def test_invalid_profile_limits(invalid: dict[str, object]) -> None:
    with pytest.raises(ValueError):
        resolve_tag_lengths(invalid)



def test_pdf_metadata_is_outside_html_tag_checks() -> None:
    row = make_url_row()
    row.content_type = "application/pdf"
    ctx = CrawlContext(url=row.address, url_row=row, title="Short")
    assert check_D12(ctx) is None
    assert check_D07(ctx) is None
    assert check_D04(ctx) is None
