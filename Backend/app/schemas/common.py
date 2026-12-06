def normalize_non_empty_text(value: str, *, field_name: str, max_length: int) -> str:
    """Trim whitespace and validate non-empty bounded text."""
    if not isinstance(value, str):
        raise ValueError(f"{field_name} must be a string")
    trimmed = value.strip()
    if not trimmed:
        raise ValueError(f"{field_name} must not be empty or whitespace-only")
    if len(trimmed) > max_length:
        raise ValueError(f"{field_name} must be at most {max_length} characters")
    return trimmed
