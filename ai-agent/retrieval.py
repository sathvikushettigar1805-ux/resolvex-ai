"""Verified FAQ retrieval with pure-Python BM25 scoring and threshold filtering."""

import json
import math
import unicodedata
from collections import Counter
from pathlib import Path
from typing import Any

MOCK_FAQ_PATH = Path(__file__).resolve().parent / "mock_data" / "faqs_mock.json"
DB_FAQ_PATH = (
    Path(__file__).resolve().parent.parent
    / "database"
    / "knowledge_base"
    / "faqs.json"
)

# Minimum BM25 score required to treat an FAQ as a relevant match.
MIN_SCORE = 1.0

_STOPWORDS = frozenset(
    {
        "a",
        "about",
        "an",
        "and",
        "anything",
        "are",
        "can",
        "do",
        "for",
        "get",
        "have",
        "help",
        "how",
        "i",
        "if",
        "in",
        "is",
        "issue",
        "it",
        "know",
        "me",
        "my",
        "need",
        "of",
        "on",
        "or",
        "please",
        "problem",
        "query",
        "question",
        "request",
        "should",
        "someone",
        "something",
        "tell",
        "that",
        "the",
        "there",
        "this",
        "to",
        "want",
        "what",
        "when",
        "where",
        "which",
        "who",
        "with",
        "you",
        "your",
    }
)

_CATEGORY_ALIASES = {
    "exam": "examination",
    "exams": "examination",
    "examination": "examination",
    "scholarships": "scholarship",
    "attendance": "attendance",
    "fee": "fees",
    "fees": "fees",
    "admissions": "admission",
    "college contact": "college_contacts",
    "college contacts": "college_contacts",
    "contact": "college_contacts",
    "contacts": "college_contacts",
}


def _canonical_category(category: str) -> str:
    normalized = " ".join(category.strip().casefold().replace("_", " ").split())
    return _CATEGORY_ALIASES.get(normalized, normalized.replace(" ", "_"))


def _is_word_char(char: str) -> bool:
    """Keep letters, numbers, and Indic combining marks inside words."""
    if char.isspace() or char == "_":
        return False
    category = unicodedata.category(char)
    return category[0] in ("L", "M", "N") or category == "Cf"


def _tokenize(text: str, drop_stopwords: bool = True) -> list[str]:
    """Extract lowercase words (preserving Indic vowel marks) with plural stemming."""
    raw_tokens: list[str] = []
    current: list[str] = []
    for char in (text or "").casefold():
        if _is_word_char(char):
            current.append(char)
        elif current:
            raw_tokens.append("".join(current))
            current.clear()
    if current:
        raw_tokens.append("".join(current))

    tokens: list[str] = []
    for token in raw_tokens:
        if drop_stopwords and token in _STOPWORDS:
            continue
        if len(token) > 3 and token.isascii() and token.endswith("s") and not token.endswith("ss"):
            tokens.append(token[:-1])
        else:
            tokens.append(token)
    return tokens


def _resolve_faq_path(faq_path: Path | str | None) -> Path:
    if faq_path is not None:
        return Path(faq_path)
    if DB_FAQ_PATH.exists():
        return DB_FAQ_PATH
    return MOCK_FAQ_PATH


def _load_verified_faqs(faq_path: Path) -> list[dict[str, Any]]:
    records = json.loads(faq_path.read_text(encoding="utf-8"))
    return [faq for faq in records if faq.get("verified") is True]


def _build_document_tokens(faq: dict[str, Any]) -> list[str]:
    """Build weighted searchable tokens from title, question, keywords, and answer."""
    parts = [
        # Boost title/question/keywords slightly so core topic matches rank cleanly.
        faq.get("title", ""),
        faq.get("title", ""),
        faq.get("question", ""),
        faq.get("question", ""),
        faq.get("answer", ""),
        " ".join(str(kw) for kw in faq.get("keywords", [])),
        " ".join(str(kw) for kw in faq.get("keywords", [])),
    ]
    for translation in faq.get("translations", {}).values():
        parts.extend(
            (
                translation.get("title", ""),
                translation.get("question", ""),
                translation.get("answer", ""),
            )
        )
    return _tokenize(" ".join(parts), drop_stopwords=True)


def _localize_faq(faq: dict[str, Any], language: str | None) -> tuple[str, str, str]:
    target_lang = language if language in ("en", "kn", "hi") else "en"
    localized = faq.get("translations", {}).get(target_lang, {})
    return (
        localized.get("title", faq.get("title", "")),
        localized.get("question", faq.get("question", "")),
        localized.get("answer", faq.get("answer", "")),
    )


def search_knowledge(
    query: str,
    language: str | None = None,
    top_k: int = 3,
    category: str | None = None,
    min_score: float = MIN_SCORE,
    faq_path: Path | str | None = None,
) -> list[dict[str, Any]]:
    """Search verified FAQs with BM25 scoring and return matches above min_score.

    Each returned item contains: id, category, title, question, answer, source,
    reference, and score. Swappable behind this interface for Member 4's retrieval.
    """
    if top_k <= 0 or not query or not query.strip():
        return []

    query_tokens = _tokenize(query, drop_stopwords=True)
    if not query_tokens:
        return []

    resolved_path = _resolve_faq_path(faq_path)
    faqs = _load_verified_faqs(resolved_path)
    if category:
        requested_category = _canonical_category(category)
        faqs = [
            faq
            for faq in faqs
            if _canonical_category(faq.get("category", "")) == requested_category
        ]

    if not faqs:
        return []

    doc_tokens_list = [_build_document_tokens(faq) for faq in faqs]
    doc_freqs = Counter()
    for tokens in doc_tokens_list:
        doc_freqs.update(set(tokens))

    num_docs = len(faqs)
    avg_doc_len = sum(len(tokens) for tokens in doc_tokens_list) / num_docs or 1.0
    k1 = 1.5
    b = 0.75

    unique_query_terms = list(dict.fromkeys(query_tokens))
    scored_results: list[dict[str, Any]] = []

    for faq, doc_tokens in zip(faqs, doc_tokens_list):
        if not doc_tokens:
            continue
        term_counts = Counter(doc_tokens)
        doc_len = len(doc_tokens)
        score = 0.0

        for term in unique_query_terms:
            tf = term_counts.get(term, 0)
            if tf == 0:
                continue
            df = doc_freqs.get(term, 0)
            idf = math.log((num_docs - df + 0.5) / (df + 0.5) + 1.0)
            numerator = tf * (k1 + 1.0)
            denominator = tf + k1 * (1.0 - b + b * (doc_len / avg_doc_len))
            score += idf * (numerator / denominator)

        if score >= min_score:
            title, question, answer = _localize_faq(faq, language)
            scored_results.append(
                {
                    "id": faq["id"],
                    "category": faq["category"],
                    "title": title,
                    "question": question,
                    "answer": answer,
                    "source": faq.get("source", ""),
                    "reference": faq.get("reference", faq["id"]),
                    "score": round(score, 4),
                }
            )

    scored_results.sort(key=lambda item: (-item["score"], item["id"]))
    return scored_results[:top_k]
