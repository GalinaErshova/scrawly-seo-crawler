import re
from typing import Optional

from sentinelseo.checks.registry import CheckSpec, CrawlContext, Finding, register


def _is_html_page(ctx: CrawlContext) -> bool:
    media_type = (getattr(ctx.url_row, "content_type", None) or "").split(";", 1)[0].strip().lower()
    return media_type in ("", "text/html", "application/xhtml+xml")


def _check_text_bound(
    ctx: CrawlContext, check_id: str, text: Optional[str], tag: str, side: str
) -> Optional[Finding]:
    if not _is_html_page(ctx):
        return None
    chars = len((text or "").strip())
    minimum = ctx.tag_lengths[f"{tag}_min_chars"]
    maximum = ctx.tag_lengths[f"{tag}_max_chars"]
    outside = (0 < chars < minimum) if side == "min" else (0 < maximum < chars)
    if not outside:
        return None
    return Finding(
        check_id=check_id, severity="Info", tier="REVIEW", affected_urls=[ctx.url],
        wp_object_map={}, evidence={"chars": chars, "min_chars": minimum, "max_chars": maximum},
        why_it_matters="This text is outside the editorial range selected for the audit.",
        recommended_fix="Review whether the text clearly describes this page.",
    )


def _headings_in_doc_order(ctx: CrawlContext) -> list[tuple[int, str]]:
    if not ctx.raw_html:
        return []
    tags = re.findall(r'<h([1-6])[^>]*>(.*?)</h\1>', ctx.raw_html, re.IGNORECASE | re.DOTALL)
    return [(int(lvl), txt) for lvl, txt in tags]

@register(
    CheckSpec(
        check_id="D01",
        domain="Titles, meta and headings",
        title="Missing page title",
        description="Detects: Missing page title",
        why_it_matters="No primary relevance/CTR signal",
        default_severity="High",
        fix_tier="AUTO",
        data_source="C",
        fix_template=None,
    )
)
def check_D01(ctx: CrawlContext) -> Optional[Finding]:
    if ctx.url_row and ctx.url_row.status == 200 and ctx.url_row.indexable and not (ctx.title and ctx.title.strip()):
        return Finding(
            check_id="D01",
            severity="High",
            tier="AUTO",
            affected_urls=[ctx.url],
            wp_object_map={},
            evidence={},
            why_it_matters="No primary relevance/CTR signal",
            recommended_fix="Add a unique, descriptive title tag."
        )
    return None

@register(
    CheckSpec(
        check_id="D02",
        domain="Titles, meta and headings",
        title="Duplicate titles (across URLs)",
        description="Detects: Duplicate titles (across URLs)",
        why_it_matters="Cannibalization, unclear target",
        default_severity="High",
        fix_tier="REVIEW",
        data_source="C",
        fix_template=None,
    )
)
def check_D02(ctx: CrawlContext) -> Optional[Finding]:
    return None

@register(
    CheckSpec(
        check_id="D03",
        domain="Titles, meta and headings",
        title="Title above the configured character limit",
        description="Title above the configured character limit",
        why_it_matters="This text is outside the editorial range selected for the audit.",
        default_severity="Info",
        fix_tier="REVIEW",
        data_source="C",
        fix_template=None,
    )
)
def check_D03(ctx: CrawlContext) -> Optional[Finding]:
    return _check_text_bound(ctx, "D03", ctx.title, "title", "max")


@register(
    CheckSpec(
        check_id="D04",
        domain="Titles, meta and headings",
        title="Title below the configured character limit",
        description="Title below the configured character limit",
        why_it_matters="This text is outside the editorial range selected for the audit.",
        default_severity="Info",
        fix_tier="REVIEW",
        data_source="C",
        fix_template=None,
    )
)
def check_D04(ctx: CrawlContext) -> Optional[Finding]:
    return _check_text_bound(ctx, "D04", ctx.title, "title", "min")


@register(
    CheckSpec(
        check_id="D05",
        domain="Titles, meta and headings",
        title="Multiple `<title>` elements",
        description="Detects: Multiple `<title>` elements",
        why_it_matters="Invalid; ambiguous",
        default_severity="Medium",
        fix_tier="AUTO",
        data_source="C",
        fix_template=None,
    )
)
def check_D05(ctx: CrawlContext) -> Optional[Finding]:
    title_count = ctx.raw_html.lower().count("<title")
    if title_count > 1:
        return Finding(
            check_id="D05",
            severity="Medium",
            tier="AUTO",
            affected_urls=[ctx.url],
            wp_object_map={},
            evidence={"count": title_count},
            why_it_matters="Invalid; ambiguous",
            recommended_fix="Keep a single title tag."
        )
    return None

@register(
    CheckSpec(
        check_id="D06",
        domain="Titles, meta and headings",
        title="Title matches H1 across comparable pages",
        description="Title matches H1 across comparable pages",
        why_it_matters="Matching titles and H1s can be appropriate for the page.",
        default_severity="Info",
        fix_tier="REVIEW",
        data_source="C",
        fix_template=None,
    )
)
def check_D06(ctx: CrawlContext) -> Optional[Finding]:
    return None

@register(
    CheckSpec(
        check_id="D07",
        domain="Titles, meta and headings",
        title="Missing meta description",
        description="Missing meta description",
        why_it_matters="A description can help the search engine choose a relevant snippet.",
        default_severity="Medium",
        fix_tier="AUTO",
        data_source="C",
        fix_template=None,
    )
)
def check_D07(ctx: CrawlContext) -> Optional[Finding]:
    row = ctx.url_row
    if row and row.status == 200 and row.indexable and _is_html_page(ctx) and not (row.meta_desc or "").strip():
        return Finding(
            check_id="D07", severity="Medium", tier="AUTO", affected_urls=[ctx.url],
            wp_object_map={}, evidence={},
            why_it_matters="A description can help the search engine choose a relevant snippet.",
            recommended_fix="Add a concise summary specific to this page.",
        )
    return None


@register(
    CheckSpec(
        check_id="D08",
        domain="Titles, meta and headings",
        title="Duplicate meta descriptions",
        description="Detects: Duplicate meta descriptions",
        why_it_matters="Weak differentiation",
        default_severity="Medium",
        fix_tier="REVIEW",
        data_source="C",
        fix_template=None,
    )
)
def check_D08(ctx: CrawlContext) -> Optional[Finding]:
    return None

@register(
    CheckSpec(
        check_id="D09",
        domain="Titles, meta and headings",
        title="Meta description below the configured character limit",
        description="Meta description below the configured character limit",
        why_it_matters="This text is outside the editorial range selected for the audit.",
        default_severity="Info",
        fix_tier="REVIEW",
        data_source="C",
        fix_template=None,
    )
)
def check_D09(ctx: CrawlContext) -> Optional[Finding]:
    return _check_text_bound(ctx, "D09", ctx.url_row.meta_desc if ctx.url_row else None, "description", "min")


@register(
    CheckSpec(
        check_id="D10",
        domain="Titles, meta and headings",
        title="Meta description above the configured character limit",
        description="Meta description above the configured character limit",
        why_it_matters="This text is outside the editorial range selected for the audit.",
        default_severity="Info",
        fix_tier="REVIEW",
        data_source="C",
        fix_template=None,
    )
)
def check_D10(ctx: CrawlContext) -> Optional[Finding]:
    return _check_text_bound(ctx, "D10", ctx.url_row.meta_desc if ctx.url_row else None, "description", "max")


@register(
    CheckSpec(
        check_id="D11",
        domain="Titles, meta and headings",
        title="Multiple meta descriptions",
        description="Detects: Multiple meta descriptions",
        why_it_matters="Ambiguous",
        default_severity="Low",
        fix_tier="AUTO",
        data_source="C",
        fix_template=None,
    )
)
def check_D11(ctx: CrawlContext) -> Optional[Finding]:
    if ctx.raw_html:
        count = len(re.findall(r'<meta[^>]+name=["\']description["\']', ctx.raw_html, re.IGNORECASE))
        if count > 1:
            return Finding(
                check_id="D11",
                severity="Low",
                tier="AUTO",
                affected_urls=[ctx.url],
                wp_object_map={},
                evidence={"count": count},
                why_it_matters="Ambiguous",
                recommended_fix="Ensure only one meta description exists."
            )
    return None

@register(
    CheckSpec(
        check_id="D12",
        domain="Titles, meta and headings",
        title="No H1 on the page",
        description="No H1 on the page",
        why_it_matters="A main heading helps readers identify the topic.",
        default_severity="Medium",
        fix_tier="REVIEW",
        data_source="C",
        fix_template=None,
    )
)
def check_D12(ctx: CrawlContext) -> Optional[Finding]:
    if ctx.url_row and ctx.url_row.status == 200 and _is_html_page(ctx) and not ctx.url_row.h1:
        return Finding(
            check_id="D12",
            severity="Medium",
            tier="REVIEW",
            affected_urls=[ctx.url],
            wp_object_map={},
            evidence={"count": 0},
            why_it_matters="A main heading helps readers identify the topic.",
            recommended_fix="Add one descriptive H1."
        )
    return None

@register(
    CheckSpec(
        check_id="D13",
        domain="Titles, meta and headings",
        title="More than one H1 on the page",
        description="More than one H1 on the page",
        why_it_matters="Check that readers can identify the main heading.",
        default_severity="Info",
        fix_tier="REVIEW",
        data_source="C",
        fix_template=None,
    )
)
def check_D13(ctx: CrawlContext) -> Optional[Finding]:
    if ctx.url_row and _is_html_page(ctx) and ctx.url_row.h1 and len(ctx.url_row.h1) > 1:
        return Finding(
            check_id="D13",
            severity="Info",
            tier="REVIEW",
            affected_urls=[ctx.url],
            wp_object_map={},
            evidence={"count": len(ctx.url_row.h1)},
            why_it_matters="Check that readers can identify the main heading.",
            recommended_fix="Review the heading hierarchy and identify the main heading."
        )
    return None

@register(
    CheckSpec(
        check_id="D14",
        domain="Titles, meta and headings",
        title="Duplicate H1 across URLs",
        description="Detects: Duplicate H1 across URLs",
        why_it_matters="Cannibalization",
        default_severity="Low",
        fix_tier="REVIEW",
        data_source="C",
        fix_template=None,
    )
)
def check_D14(ctx: CrawlContext) -> Optional[Finding]:
    return None

@register(
    CheckSpec(
        check_id="D15",
        domain="Titles, meta and headings",
        title="Broken heading order (skips H2→H4)",
        description="Detects: Broken heading order (skips H2→H4)",
        why_it_matters="Accessibility + structure signal",
        default_severity="Low",
        fix_tier="REVIEW",
        data_source="C",
        fix_template=None,
    )
)
def check_D15(ctx: CrawlContext) -> Optional[Finding]:
    ordered = _headings_in_doc_order(ctx)
    prev = 0
    jumped = False
    for lvl, _txt in ordered:
        if prev and lvl > prev + 1:
            jumped = True
            break
        prev = lvl
    if jumped:
        return Finding(
            check_id="D15",
            severity="Low",
            tier="REVIEW",
            affected_urls=[ctx.url],
            wp_object_map={},
            evidence={},
            why_it_matters="Accessibility + structure signal",
            recommended_fix="Keep heading hierarchy sequential."
        )
    return None

@register(
    CheckSpec(
        check_id="D16",
        domain="Titles, meta and headings",
        title="Empty heading tags",
        description="Detects: Empty heading tags",
        why_it_matters="Structural noise",
        default_severity="Low",
        fix_tier="REVIEW",
        data_source="C",
        fix_template=None,
    )
)
def check_D16(ctx: CrawlContext) -> Optional[Finding]:
    if ctx.url_row:
        headings = {
            1: ctx.url_row.h1 or [],
            2: ctx.url_row.h2 or [],
            3: ctx.url_row.h3 or [],
            4: ctx.url_row.h4 or [],
            5: ctx.url_row.h5 or [],
            6: ctx.url_row.h6 or [],
        }
        empties = [lvl for lvl, texts in headings.items() for t in texts if not t.strip()]
        if empties:
            return Finding(
                check_id="D16",
                severity="Low",
                tier="REVIEW",
                affected_urls=[ctx.url],
                wp_object_map={},
                evidence={},
                why_it_matters="Structural noise",
                recommended_fix="Remove empty headings or add text."
            )
    return None

@register(
    CheckSpec(
        check_id="D17",
        domain="Titles, meta and headings",
        title="Title/description created or modified by JS only",
        description="Detects: Title/description created or modified by JS only",
        why_it_matters="Render-dependent metadata",
        default_severity="Medium",
        fix_tier="REVIEW",
        data_source="R",
        fix_template=None,
    )
)
def check_D17(ctx: CrawlContext) -> Optional[Finding]:
    render_diff = {d.element: d.state for d in ctx.render_diffs} if ctx.render_diffs else {}
    changed = [k for k in ("title", "meta_desc") if render_diff.get(k) in ("created", "modified")]
    if changed:
        return Finding(
            check_id="D17",
            severity="Medium",
            tier="REVIEW",
            affected_urls=[ctx.url],
            wp_object_map={},
            evidence={"changed": changed},
            why_it_matters="Render-dependent metadata",
            recommended_fix="Render metadata server-side."
        )
    return None

@register(
    CheckSpec(
        check_id="D18",
        domain="Titles, meta and headings",
        title="Meta keywords tag present",
        description="Detects: Meta keywords tag present",
        why_it_matters="Google ignores meta keywords. Yandex may use them for query relevance.",
        default_severity="Low",
        fix_tier="AUTO",
        data_source="C",
        fix_template=None,
    )
)
def check_D18(ctx: CrawlContext) -> Optional[Finding]:
    if ctx.raw_html and bool(re.search(r'<meta[^>]+name=["\']keywords["\']', ctx.raw_html, re.IGNORECASE)):
        return Finding(
            check_id="D18",
            severity="Low",
            tier="AUTO",
            affected_urls=[ctx.url],
            wp_object_map={},
            evidence={},
            why_it_matters="Google ignores meta keywords. Yandex may use them for query relevance.",
            recommended_fix="Review the field if it is maintained for Yandex."
        )
    return None

@register(
    CheckSpec(
        check_id="D19",
        domain="Titles, meta and headings",
        title="Missing Open Graph preview fields",
        description="Detects: Missing Open Graph preview fields",
        why_it_matters="Poor social/preview rendering",
        default_severity="Low",
        fix_tier="AUTO",
        data_source="C",
        fix_template=None,
    )
)
def check_D19(ctx: CrawlContext) -> Optional[Finding]:
    if ctx.raw_html and ctx.url_row and getattr(ctx.url_row, "indexable", True):
        missing = []
        if not re.search(r'<meta[^>]+property=["\']og:title["\']', ctx.raw_html, re.IGNORECASE):
            missing.append("og:title")
        if not re.search(r'<meta[^>]+property=["\']og:description["\']', ctx.raw_html, re.IGNORECASE):
            missing.append("og:description")
        if not re.search(r'<meta[^>]+property=["\']og:image["\']', ctx.raw_html, re.IGNORECASE):
            missing.append("og:image")

        if missing:
            return Finding(
                check_id="D19",
                severity="Low",
                tier="AUTO",
                affected_urls=[ctx.url],
                wp_object_map={},
                evidence={"missing": missing},
                why_it_matters="Poor social/preview rendering",
                recommended_fix="Add the listed Open Graph fields to complete the link preview."
            )
    return None

@register(
    CheckSpec(
        check_id="D20",
        domain="Titles, meta and headings",
        title="Missing viewport meta",
        description="Detects: Missing viewport meta",
        why_it_matters="Mobile rendering broken",
        default_severity="High",
        fix_tier="REVIEW",
        data_source="C",
        fix_template=None,
    )
)
def check_D20(ctx: CrawlContext) -> Optional[Finding]:
    if ctx.url_row and ctx.url_row.status == 200 and ctx.raw_html:
        if not re.search(r'<meta[^>]+name=["\']viewport["\']', ctx.raw_html, re.IGNORECASE):
            return Finding(
                check_id="D20",
                severity="High",
                tier="REVIEW",
                affected_urls=[ctx.url],
                wp_object_map={},
                evidence={},
                why_it_matters="Mobile rendering broken",
                recommended_fix="Add <meta name=viewport content='width=device-width, initial-scale=1'>."
            )
    return None

@register(
    CheckSpec(
        check_id="D21",
        domain="Titles, meta and headings",
        title="Heading length outside the configured range",
        description="Heading length outside the configured range",
        why_it_matters="A heading falls outside the editorial range selected for its level.",
        default_severity="Info",
        fix_tier="REVIEW",
        data_source="C",
        fix_template=None,
    )
)
def check_D21(ctx: CrawlContext) -> Optional[Finding]:
    if not ctx.url_row:
        return None
    headings = []
    for level in range(1, 7):
        tag = f"h{level}"
        minimum = ctx.tag_lengths[f"{tag}_min_chars"]
        maximum = ctx.tag_lengths[f"{tag}_max_chars"]
        if not (minimum or maximum):
            continue
        for position, text in enumerate(getattr(ctx.url_row, tag) or [], 1):
            chars = len(text.strip())
            if chars and (chars < minimum or 0 < maximum < chars):
                headings.append({
                    "tag": tag, "position": position, "chars": chars,
                    "min_chars": minimum, "max_chars": maximum,
                })
    if not headings:
        return None
    return Finding(
        check_id="D21", severity="Info", tier="REVIEW", affected_urls=[ctx.url],
        wp_object_map={}, evidence={"headings": headings},
        why_it_matters="A heading falls outside the editorial range selected for its level.",
        recommended_fix="Review whether each heading clearly describes its section.",
    )
