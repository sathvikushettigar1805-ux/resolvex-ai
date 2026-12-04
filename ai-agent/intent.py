"""Multilingual intent classification (Phase 3 keyword rules + Phase 5 LLM stub)."""

import re
from typing import Any

from language import detect_language
from llm import LLMError, call_llm_json
from prompts import build_understand_prompts

# Section 5 canonical intent list (confirm with team before Phase 3 is final).
INTENTS = (
    "examination_query",
    "scholarship_information",
    "attendance_information",
    "fee_information",
    "hostel_complaint",
    "admission_information",
    "college_contact",
    "human_request",
    "sensitive_complaint",
    "general_query",
    "unknown",
)

# Maps domain intents to Member 4's FAQ / department categories.
INTENT_TO_CATEGORY = {
    "examination_query": "examination",
    "scholarship_information": "scholarship",
    "attendance_information": "attendance",
    "fee_information": "fees",
    "hostel_complaint": "hostel",
    "admission_information": "admission",
    "college_contact": "college_contacts",
}

# Ordered from highest priority (safety & explicit human handoff) to general.
_KEYWORD_RULES: tuple[tuple[str, dict[str, tuple[str, ...]]], ...] = (
    (
        "sensitive_complaint",
        {
            "en": (
                "harassment",
                "harassing",
                "harassed",
                "harass",
                "ragging",
                "bullying",
                "bullied",
                "bully",
                "discrimination",
                "discriminating",
                "discriminate",
                "abuse",
                "abused",
                "abusive",
                "threatening",
                "threaten",
                "threat",
                "assault",
                "violence",
                "unsafe",
                "medical emergency",
                "emergency",
                "suicide",
                "self-harm",
                "self harm",
                "stalking",
                "molestation",
            ),
            "kn": (
                "ಕಿರುಕುಳ",
                "ರ್ಯಾಗಿಂಗ್",
                "ರ‍್ಯಾಗಿಂಗ್",
                "ತಾರತಮ್ಯ",
                "ದೌರ್ಜನ್ಯ",
                "ಬೆದರಿಕೆ",
                "ಹಲ್ಲೆ",
                "ತುರ್ತು",
                "ಅಪಾಯ",
                "ಅಸುರಕ್ಷಿತ",
            ),
            "hi": (
                "उत्पीड़न",
                "रैगिंग",
                "भेदभाव",
                "दुर्व्यवहार",
                "धमकी",
                "मारपीट",
                "हिंसा",
                "आपातकाल",
                "आपातकालीन",
                "असुरक्षित",
                "प्रताड़ना",
            ),
        },
    ),
    (
        "human_request",
        {
            "en": (
                "speak to a person",
                "talk to a person",
                "speak to a human",
                "talk to a human",
                "speak with someone",
                "talk to someone",
                "talk to staff",
                "speak to staff",
                "human agent",
                "human support",
                "real person",
                "live agent",
                "connect me to",
                "transfer me to",
                "escalate",
                "representative",
                "human",
            ),
            "kn": (
                "ವ್ಯಕ್ತಿಯೊಂದಿಗೆ ಮಾತನಾಡ",
                "ಸಿಬ್ಬಂದಿಯೊಂದಿಗೆ ಮಾತನಾಡ",
                "ಅಧಿಕಾರಿಯೊಂದಿಗೆ ಮಾತನಾಡ",
                "ನೇರವಾಗಿ ಮಾತನಾಡ",
                "ಮಾನವ ಸಹಾಯ",
                "ಪ್ರತಿನಿಧಿ",
                "ಮನುಷ್ಯ",
            ),
            "hi": (
                "इंसान से बात",
                "व्यक्ति से बात",
                "स्टाफ से बात",
                "अधिकारी से बात",
                "प्रतिनिधि से बात",
                "एजेंट से बात",
                "किसी व्यक्ति",
                "मानव सहायता",
                "सीधे बात",
            ),
        },
    ),
    (
        "examination_query",
        {
            "en": (
                "hall ticket",
                "admit card",
                "exam schedule",
                "exam timetable",
                "internal exam",
                "internal assessment",
                "grade card",
                "examination",
                "timetable",
                "revaluation",
                "supplementary",
                "backlog",
                "arrear",
                "results",
                "result",
                "marks",
                "exam",
                "cia",
            ),
            "kn": (
                "ಹಾಲ್ ಟಿಕೆಟ್",
                "ಪ್ರವೇಶ ಪತ್ರ",
                "ಆಂತರಿಕ ಪರೀಕ್ಷೆ",
                "ಆಂತರಿಕ ಮೌಲ್ಯಮಾಪನ",
                "ಪರೀಕ್ಷಾ",
                "ಪರೀಕ್ಷೆ",
                "ವೇಳಾಪಟ್ಟಿ",
                "ಫಲಿತಾಂಶ",
                "ಮರುಮೌಲ್ಯಮಾಪನ",
                "ಅಂಕ",
            ),
            "hi": (
                "हॉल टिकट",
                "प्रवेश पत्र",
                "आंतरिक परीक्षा",
                "आंतरिक मूल्यांकन",
                "समय-सारणी",
                "समय सारणी",
                "परीक्षा",
                "एग्जाम",
                "परिणाम",
                "रिजल्ट",
                "टाइमटेबल",
                "अंक",
            ),
        },
    ),
    (
        "scholarship_information",
        {
            "en": (
                "scholarships",
                "scholarship",
                "financial aid",
                "fee concession",
                "freeship",
                "stipend",
                "ssp",
                "nsp",
            ),
            "kn": (
                "ವಿದ್ಯಾರ್ಥಿವೇತನ",
                "ಆರ್ಥಿಕ ನೆರವು",
                "ಶಿಷ್ಯವೇತನ",
                "ಸ್ಕಾಲರ್‌ಶಿಪ್",
                "ಸ್ಕಾಲರ್ಶಿಪ್",
            ),
            "hi": (
                "छात्रवृत्ति",
                "वित्तीय सहायता",
                "स्कॉलरशिप",
                "वजीफा",
            ),
        },
    ),
    (
        "attendance_information",
        {
            "en": (
                "attendance shortage",
                "low attendance",
                "attendance",
                "condonation",
                "absent",
                "shortage",
            ),
            "kn": (
                "ಹಾಜರಾತಿ ಕೊರತೆ",
                "ಕಡಿಮೆ ಹಾಜರಾತಿ",
                "ಹಾಜರಾತಿ",
                "ಗೈರು",
                "ಅಟೆಂಡೆನ್ಸ್",
            ),
            "hi": (
                "कम उपस्थिति",
                "उपस्थिति",
                "अटेंडेंस",
                "अनुपस्थित",
                "हाजिरी",
            ),
        },
    ),
    (
        "fee_information",
        {
            "en": (
                "fee balance",
                "fee payment",
                "late fee",
                "due date",
                "tuition",
                "challan",
                "receipt",
                "refund",
                "fees",
                "fee",
            ),
            "kn": (
                "ಶುಲ್ಕ ಪಾವತಿ",
                "ವಿಳಂಬ ಶುಲ್ಕ",
                "ಶುಲ್ಕ ಬಾಕಿ",
                "ಶುಲ್ಕ",
                "ರಸೀದಿ",
                "ಫೀಸ್",
            ),
            "hi": (
                "शुल्क भुगतान",
                "विलंब शुल्क",
                "फीस बकाया",
                "फीस",
                "शुल्क",
                "रसीद",
                "चालान",
            ),
        },
    ),
    (
        "hostel_complaint",
        {
            "en": (
                "hostel maintenance",
                "hostel complaint",
                "hostel room",
                "accommodation",
                "dormitory",
                "water leak",
                "mess food",
                "hostel",
                "warden",
                "dorm",
            ),
            "kn": (
                "ವಿದ್ಯಾರ್ಥಿನಿಲಯ",
                "ಹಾಸ್ಟೆಲ್",
                "ವಸತಿ",
                "ವಾರ್ಡನ್",
                "ಕೊಠಡಿ",
                "ದುರಸ್ತಿ",
            ),
            "hi": (
                "छात्रावास",
                "हॉस्टल",
                "आवास",
                "वार्डन",
                "कमरा",
                "कमरे",
                "मरम्मत",
                "मेस",
            ),
        },
    ),
    (
        "admission_information",
        {
            "en": (
                "admission documents",
                "document verification",
                "seat allotment",
                "admissions",
                "admission",
                "prospectus",
                "enrollment",
                "enrolment",
                "counselling",
                "counseling",
            ),
            "kn": (
                "ಪ್ರವೇಶ ದಾಖಲೆ",
                "ದಾಖಲೆ ಪರಿಶೀಲನೆ",
                "ಪ್ರವೇಶಾತಿ",
                "ಪ್ರವೇಶ",
                "ಅಡ್ಮಿಷನ್",
                "ಮಾಹಿತಿಪುಸ್ತಕ",
            ),
            "hi": (
                "प्रवेश दस्तावेज़",
                "दस्तावेज़ सत्यापन",
                "प्रवेश",
                "एडमिशन",
                "दाखिला",
                "विवरणिका",
                "नामांकन",
            ),
        },
    ),
    (
        "college_contact",
        {
            "en": (
                "college contact",
                "contact details",
                "office hours",
                "phone number",
                "which office",
                "help desk",
                "helpdesk",
                "directory",
                "registrar",
                "helpline",
                "contact",
                "email",
            ),
            "kn": (
                "ಸಂಪರ್ಕ ವಿವರ",
                "ಕಚೇರಿ ಸಮಯ",
                "ಯಾವ ಕಚೇರಿ",
                "ಸಹಾಯ ಕೇಂದ್ರ",
                "ದೂರವಾಣಿ",
                "ಸಂಪರ್ಕ",
                "ಇಮೇಲ್",
            ),
            "hi": (
                "संपर्क विवरण",
                "कार्यालय समय",
                "किस कार्यालय",
                "हेल्प डेस्क",
                "हेल्पडेस्क",
                "फोन नंबर",
                "निर्देशिका",
                "संपर्क",
                "ईमेल",
            ),
        },
    ),
    (
        "general_query",
        {
            "en": (
                "what can you do",
                "how can you help",
                "good morning",
                "good afternoon",
                "good evening",
                "college info",
                "hello",
                "help",
                "hey",
                "hi",
            ),
            "kn": (
                "ನಮಸ್ಕಾರ",
                "ಹಲೋ",
                "ಏನು ಸಹಾಯ",
                "ಸಹಾಯ ಬೇಕು",
                "ಸೇವೆಗಳ",
                "ಸೇವೆ",
            ),
            "hi": (
                "नमस्ते",
                "नमस्कार",
                "हेलो",
                "मदद चाहिए",
                "क्या मदद",
                "सेवाएँ",
            ),
        },
    ),
)


def _matches_keyword(normalized_text: str, keyword: str, is_english: bool) -> bool:
    """Match English keywords on word boundaries and Indic keywords by substring."""
    if is_english:
        pattern = r"\b" + re.escape(keyword) + r"\b"
        return re.search(pattern, normalized_text) is not None
    return keyword in normalized_text


def classify_intent_keywords(text: str | None, language: str | None = None) -> str:
    """Classify a user message into one of the Section 5 intents using keyword rules.

    Checks the target language keywords alongside English fallback keywords so
    code-mixed messages (e.g., Kannada or Hindi with English terms) still match.
    Returns 'unknown' when no rule matches.
    """
    if not text or not text.strip():
        return "unknown"

    normalized = " ".join(text.casefold().split())
    detected = language if language in ("en", "kn", "hi") else detect_language(text)
    languages_to_check = (detected, "en") if detected != "en" else ("en", "kn", "hi")

    for intent_name, lang_map in _KEYWORD_RULES:
        for lang_code in languages_to_check:
            for keyword in lang_map.get(lang_code, ()):
                if _matches_keyword(normalized, keyword, is_english=(lang_code == "en")):
                    return intent_name

        # Fallback across remaining scripts in case caller passed an inaccurate hint.
        for lang_code, keywords in lang_map.items():
            if lang_code in languages_to_check:
                continue
            for keyword in keywords:
                if _matches_keyword(normalized, keyword, is_english=(lang_code == "en")):
                    return intent_name

    return "unknown"


def understand_message(
    text: str | None,
    language: str | None = None,
    use_llm: bool = True,
) -> dict[str, Any]:
    """Extract intent, category, English search query, and escalation flags.

    Uses deterministic keyword rules first (especially for sensitive/human safety
    signals), then calls the LLM for multilingual/Romanised understanding and
    cross-language English search query generation. Falls back safely if the LLM
    fails or is unavailable.
    """
    resolved_language = language if language in ("en", "kn", "hi") else detect_language(text)
    cleaned_text = (text or "").strip()
    keyword_intent = classify_intent_keywords(cleaned_text, resolved_language)

    fallback = {
        "intent": keyword_intent,
        "category": INTENT_TO_CATEGORY.get(keyword_intent),
        "english_search_query": cleaned_text,
        "needs_clarification": keyword_intent == "unknown",
        "clarifying_question": None,
        "is_sensitive": keyword_intent == "sensitive_complaint",
        "wants_human": keyword_intent == "human_request",
        "llm_used": False,
        "llm_failed": False,
    }

    if not cleaned_text or not use_llm:
        return fallback

    # Safety-critical keyword matches never get downgraded by the LLM.
    if keyword_intent in ("sensitive_complaint", "human_request"):
        return fallback

    system_prompt, user_prompt = build_understand_prompts(cleaned_text, resolved_language)
    try:
        raw = call_llm_json(system_prompt=system_prompt, user_prompt=user_prompt)
    except LLMError:
        fallback["llm_failed"] = True
        return fallback

    llm_intent = raw.get("intent")
    if isinstance(llm_intent, str) and llm_intent in INTENTS:
        final_intent = keyword_intent if llm_intent == "unknown" and keyword_intent != "unknown" else llm_intent
    else:
        final_intent = keyword_intent

    valid_categories = set(INTENT_TO_CATEGORY.values())
    llm_category = raw.get("category")
    final_category = (
        llm_category
        if isinstance(llm_category, str) and llm_category in valid_categories
        else INTENT_TO_CATEGORY.get(final_intent)
    )

    english_query = str(raw.get("english_search_query") or "").strip() or cleaned_text
    is_sensitive = bool(raw.get("is_sensitive")) or final_intent == "sensitive_complaint"
    wants_human = bool(raw.get("wants_human")) or final_intent == "human_request"
    needs_clarification = (
        bool(raw.get("needs_clarification"))
        and not is_sensitive
        and not wants_human
        and final_intent == "unknown"
    )
    clarifying_raw = raw.get("clarifying_question")
    clarifying_question = (
        clarifying_raw.strip()
        if isinstance(clarifying_raw, str) and clarifying_raw.strip()
        else None
    )

    return {
        "intent": final_intent,
        "category": final_category,
        "english_search_query": english_query,
        "needs_clarification": needs_clarification,
        "clarifying_question": clarifying_question,
        "is_sensitive": is_sensitive,
        "wants_human": wants_human,
        "llm_used": True,
        "llm_failed": False,
    }
