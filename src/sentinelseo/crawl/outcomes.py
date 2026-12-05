from dataclasses import dataclass, field
from typing import Any


@dataclass(frozen=True)
class CrawlSkip:
    """Why a requested document has no page result."""

    reason: str
    details: dict[str, Any] = field(default_factory=dict)
