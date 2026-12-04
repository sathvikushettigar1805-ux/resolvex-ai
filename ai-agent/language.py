"""Script-based language detection for English (en), Kannada (kn), and Hindi (hi)."""

import unicodedata

KANNADA_START = "\u0C80"
KANNADA_END = "\u0CFF"
DEVANAGARI_START = "\u0900"
DEVANAGARI_END = "\u097F"


def _is_ignored_char(char: str) -> bool:
    """Return True for whitespace, digits, and punctuation in any script."""
    if char.isspace() or char.isdigit():
        return True
    return unicodedata.category(char).startswith("P")


def _is_english_letter(char: str) -> bool:
    """Return True for ASCII Latin alphabet letters."""
    return ("a" <= char <= "z") or ("A" <= char <= "Z")


def detect_language(text: str | None) -> str:
    """Detect whether text is primarily English ('en'), Kannada ('kn'), or Hindi ('hi').

    Counts non-digit, non-space, non-punctuation characters in the Kannada
    (U+0C80-U+0CFF), Devanagari (U+0900-U+097F), and Latin script ranges.
    The script with the highest character count wins; ties and empty inputs
    default to 'en'.
    """
    if not text:
        return "en"

    counts = {"en": 0, "kn": 0, "hi": 0}

    for char in text:
        if _is_ignored_char(char):
            continue
        if KANNADA_START <= char <= KANNADA_END:
            counts["kn"] += 1
        elif DEVANAGARI_START <= char <= DEVANAGARI_END:
            counts["hi"] += 1
        elif _is_english_letter(char):
            counts["en"] += 1

    # Require an Indic script to strictly beat English (and the other Indic script)
    # so ties and zero-count inputs safely default to "en".
    if counts["kn"] > counts["hi"] and counts["kn"] > counts["en"]:
        return "kn"
    if counts["hi"] > counts["kn"] and counts["hi"] > counts["en"]:
        return "hi"
    return "en"
