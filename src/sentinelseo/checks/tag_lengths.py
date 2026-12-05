"""Editorial character limits. A zero bound disables that side of a range."""
from collections.abc import Mapping

TAG_LENGTH_DEFAULTS: dict[str, int] = {
    "title_min_chars": 50,
    "title_max_chars": 65,
    "description_min_chars": 130,
    "description_max_chars": 160,
    **{f"h{level}_{side}_chars": 0 for level in range(1, 7) for side in ("min", "max")},
}


def resolve_tag_lengths(config: Mapping[str, object]) -> dict[str, int]:
    limits = {}
    for key, default in TAG_LENGTH_DEFAULTS.items():
        value = config.get(key, default)
        if not isinstance(value, int) or isinstance(value, bool) or value < 0:
            raise ValueError(f"{key} must be a non-negative integer")
        limits[key] = value

    for tag in ("title", "description", *(f"h{n}" for n in range(1, 7))):
        minimum = limits[f"{tag}_min_chars"]
        maximum = limits[f"{tag}_max_chars"]
        if maximum and minimum > maximum:
            raise ValueError(f"{tag}_max_chars must be zero or at least {tag}_min_chars")
    return limits
