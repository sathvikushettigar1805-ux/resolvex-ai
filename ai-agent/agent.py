"""Entry point, escalation rules, and orchestration pipeline for the ResolveX AI agent."""

import re
from typing import Any, Literal

from pydantic import BaseModel, Field

from intent import INTENT_TO_CATEGORY, INTENTS, understand_message
from language import detect_language
from llm import LLMError, call_llm_json
from prompts import build_answer_prompts
from tools import (
    ALLOWED_CATEGORIES as TOOL_ALLOWED_CATEGORIES,
    MAX_DESCRIPTION_LENGTH,
    TicketService,
    create_ticket,
    search_kb,
)

ALLOWED_LANGUAGES = ("en", "kn", "hi")
ALLOWED_STATUSES = ("resolved", "needs_information", "escalated", "unresolved")
DEFAULT_CONVERSATION_ID = "conv_001"

# Sensitive-complaint keywords across English, Kannada, and Hindi.
# Evaluated deterministically in code so safety escalations never rely on the LLM alone.
SENSITIVE_KEYWORDS: dict[str, tuple[str, ...]] = {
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
        "stalking",
        "molestation",
        "suicide",
        "self-harm",
        "self harm",
        "medical emergency",
        "emergency",
    ),
    "kn": (
        "ಕಿರುಕುಳ",
        "ರ್ಯಾಗಿಂಗ್",
        "ರ‍್ಯಾಗಿಂಗ್",
        "ತಾರತಮ್ಯ",
        "ದೌರ್ಜನ್ಯ",
        "ಬೆದರಿಕೆ",
        "ಹಲ್ಲೆ",
        "ಅಸುರಕ್ಷಿತ",
        "ಅಪಾಯ",
        "ತುರ್ತು",
    ),
    "hi": (
        "उत्पीड़न",
        "रैगिंग",
        "भेदभाव",
        "दुर्व्यवहार",
        "धमकी",
        "मारपीट",
        "हिंसा",
        "असुरक्षित",
        "प्रताड़ना",
        "आपातकाल",
        "आपातकालीन",
    ),
}

EMERGENCY_KEYWORDS: dict[str, tuple[str, ...]] = {
    "en": (
        "medical emergency",
        "emergency",
        "ambulance",
        "bleeding",
        "unconscious",
        "suicide",
        "self-harm",
        "self harm",
        "immediate danger",
        "life threatening",
    ),
    "kn": (
        "ವೈದ್ಯಕೀಯ ತುರ್ತು",
        "ತುರ್ತು",
        "ಆಂಬ್ಯುಲೆನ್ಸ್",
        "ಪ್ರಾಣಾಪಾಯ",
    ),
    "hi": (
        "चिकित्सा आपातकाल",
        "आपातकाल",
        "आपातकालीन",
        "एम्बुलेंस",
        "जान का खतरा",
    ),
}

REPEATED_UNRESOLVED_PHRASES: dict[str, tuple[str, ...]] = {
    "en": (
        "asked this before",
        "asked before",
        "repeatedly",
        "repeated issue",
        "multiple times",
        "again and again",
        "still not resolved",
        "still unresolved",
        "not resolved yet",
        "nobody helped",
        "no one helped",
        "no response yet",
    ),
    "kn": (
        "ಮತ್ತೆ ಮತ್ತೆ",
        "ಹಲವು ಬಾರಿ",
        "ಇನ್ನೂ ಬಗೆಹರಿಯಲಿಲ್ಲ",
        "ಇನ್ನೂ ಪರಿಹಾರವಾಗಿಲ್ಲ",
        "ಪ್ರತಿಕ್ರಿಯೆ ಬಂದಿಲ್ಲ",
    ),
    "hi": (
        "पहले भी पूछा",
        "बार-बार",
        "कई बार",
        "अभी तक हल नहीं",
        "अभी तक समाधान नहीं",
        "कोई जवाब नहीं",
    ),
}


class SourceItem(BaseModel):
    """Single knowledge source citation in the shared API contract."""

    title: str
    reference: str


class AgentResponse(BaseModel):
    """Validated shared API response contract returned to Member 2's backend."""

    conversation_id: str
    reply: str
    language: Literal["en", "kn", "hi"]
    intent: str
    status: Literal["resolved", "needs_information", "escalated", "unresolved"]
    sources: list[SourceItem] = Field(default_factory=list)
    escalation_required: bool
    ticket_id: str | int | None = None


_MESSAGES = {
    "empty_or_clarify": {
        "en": (
            "Could you please share a few more details about your college request "
            "(such as examinations, scholarships, attendance, fees, hostel, "
            "admissions, or college contacts)?"
        ),
        "kn": (
            "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಕಾಲೇಜು ಸಂಬಂಧಿತ ಸಮಸ್ಯೆ ಅಥವಾ ಪ್ರಶ್ನೆಯ ವಿವರಗಳನ್ನು "
            "(ಪರೀಕ್ಷೆ, ವಿದ್ಯಾರ್ಥಿವೇತನ, ಹಾಜರಾತಿ, ಶುಲ್ಕ, ಹಾಸ್ಟೆಲ್, ಪ್ರವೇಶ ಅಥವಾ "
            "ಕಚೇರಿ ಸಂಪರ್ಕ) ಸ್ವಲ್ಪ ಸ್ಪಷ್ಟವಾಗಿ ತಿಳಿಸಿ."
        ),
        "hi": (
            "कृपया अपने कॉलेज से जुड़े प्रश्न या समस्या का थोड़ा और विवरण दें "
            "(जैसे परीक्षा, छात्रवृत्ति, उपस्थिति, फीस, छात्रावास, प्रवेश या "
            "कार्यालय संपर्क)।"
        ),
    },
    "human_escalation": {
        "en": (
            "I recommend contacting staff; a ticket could not be created yet. "
            "I am escalating your request so a human support staff member can assist you."
        ),
        "kn": (
            "ಸಿಬ್ಬಂದಿಯನ್ನು ಸಂಪರ್ಕಿಸಲು ಶಿಫಾರಸು ಮಾಡುತ್ತೇನೆ; ಇನ್ನೂ ಟಿಕೆಟ್ ರಚಿಸಲು "
            "ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮಾನವ ಸಹಾಯ ಸಿಬ್ಬಂದಿ ನೆರವಿಗಾಗಿ ನಿಮ್ಮ ವಿನಂತಿಯನ್ನು "
            "ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ."
        ),
        "hi": (
            "स्टाफ से संपर्क करने की सिफारिश की जाती है; अभी टिकट बनाया नहीं जा "
            "सका। मानव सहायता स्टाफ की मदद के लिए आपका अनुरोध आगे भेजा जा रहा है।"
        ),
    },
    "repeated_escalation": {
        "en": (
            "Because this issue remains unresolved after earlier attempts, I recommend "
            "contacting staff; a ticket could not be created yet, and your request is "
            "marked for human escalation."
        ),
        "kn": (
            "ಈ ಸಮಸ್ಯೆ ಇನ್ನೂ ಬಗೆಹರಿಯದ ಕಾರಣ, ಸಿಬ್ಬಂದಿಯನ್ನು ಸಂಪರ್ಕಿಸಲು ಶಿಫಾರಸು "
            "ಮಾಡುತ್ತೇನೆ; ಇನ್ನೂ ಟಿಕೆಟ್ ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ, ಆದರೆ ನಿಮ್ಮ ವಿನಂತಿಯನ್ನು "
            "ಮಾನವ ಸಿಬ್ಬಂದಿ ಪರಿಶೀಲನೆಗೆ ಗುರುತಿಸಲಾಗಿದೆ."
        ),
        "hi": (
            "यह समस्या पहले प्रयासों के बाद भी हल न होने के कारण, स्टाफ से संपर्क "
            "करने की सिफारिश की जाती है; अभी टिकट बनाया नहीं जा सका, और आपका "
            "अनुरोध मानव एस्केलेशन के लिए चिह्नित किया गया है।"
        ),
    },
    "sensitive_escalation": {
        "en": (
            "This sensitive concern requires immediate human review. I recommend "
            "contacting staff; a ticket could not be created yet. If this is an active "
            "safety or medical emergency, please contact emergency services and campus "
            "authorities immediately as well as the college."
        ),
        "kn": (
            "ಈ ಗಂಭೀರ ವಿಷಯಕ್ಕೆ ತಕ್ಷಣದ ಮಾನವ ಪರಿಶೀಲನೆ ಅಗತ್ಯವಿದೆ. ಸಿಬ್ಬಂದಿಯನ್ನು "
            "ಸಂಪರ್ಕಿಸಲು ಶಿಫಾರಸು ಮಾಡುತ್ತೇನೆ; ಇನ್ನೂ ಟಿಕೆಟ್ ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. "
            "ಇದು ತುರ್ತು ಸುರಕ್ಷತಾ ಅಥವಾ ವೈದ್ಯಕೀಯ ಪರಿಸ್ಥಿತಿಯಾಗಿದ್ದರೆ, ಕಾಲೇಜಿನೊಂದಿಗೆ "
            "ತಕ್ಷಣ ತುರ್ತು ಸೇವೆಗಳು ಮತ್ತು ಸಂಬಂಧಿತ ಅಧಿಕಾರಿಗಳನ್ನು ಸಂಪರ್ಕಿಸಿ."
        ),
        "hi": (
            "इस संवेदनशील मामले के लिए तत्काल मानव समीक्षा आवश्यक है। स्टाफ से "
            "संपर्क करने की सिफारिश की जाती है; अभी टिकट बनाया नहीं जा सका। यदि यह "
            "सुरक्षा या चिकित्सा आपातकाल है, तो कृपया कॉलेज के साथ-साथ तुरंत "
            "आपातकालीन सेवाओं और संबंधित अधिकारियों से भी संपर्क करें।"
        ),
    },
    "unresolved": {
        "en": (
            "I could not find verified information in the knowledge base to answer "
            "this accurately. I recommend contacting staff; a ticket could not be "
            "created yet."
        ),
        "kn": (
            "ಈ ಪ್ರಶ್ನೆಗೆ ನಿಖರವಾಗಿ ಉತ್ತರಿಸಲು ಜ್ಞಾನಕೋಶದಲ್ಲಿ ಪರಿಶೀಲಿತ ಮಾಹಿತಿ "
            "ಲಭ್ಯವಾಗಲಿಲ್ಲ. ಸಿಬ್ಬಂದಿಯನ್ನು ಸಂಪರ್ಕಿಸಲು ಶಿಫಾರಸು ಮಾಡುತ್ತೇನೆ; ಇನ್ನೂ "
            "ಟಿಕೆಟ್ ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ."
        ),
        "hi": (
            "इस प्रश्न का सटीक उत्तर देने के लिए ज्ञानकोश में सत्यापित जानकारी नहीं "
            "मिली। स्टाफ से संपर्क करने की सिफारिश की जाती है; अभी टिकट बनाया नहीं "
            "जा सका।"
        ),
    },
    "llm_fallback": {
        "en": (
            "Automated assistance is temporarily unavailable right now. I recommend "
            "contacting staff; a ticket could not be created yet."
        ),
        "kn": (
            "ಸ್ವಯಂಚಾಲಿತ ಸಹಾಯ ಸೇವೆ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ. ಸಿಬ್ಬಂದಿಯನ್ನು "
            "ಸಂಪರ್ಕಿಸಲು ಶಿಫಾರಸು ಮಾಡುತ್ತೇನೆ; ಇನ್ನೂ ಟಿಕೆಟ್ ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ."
        ),
        "hi": (
            "स्वचालित सहायता सेवा अभी अस्थायी रूप से उपलब्ध नहीं है। स्टाफ से संपर्क "
            "करने की सिफारिश की जाती है; अभी टिकट बनाया नहीं जा सका।"
        ),
    },
}


def _matches_phrase_map(text: str, phrase_map: dict[str, tuple[str, ...]]) -> bool:
    """Match English phrases on word boundaries and Indic phrases by substring."""
    normalized = " ".join((text or "").casefold().split())
    if not normalized:
        return False
    for lang_code, phrases in phrase_map.items():
        for phrase in phrases:
            if lang_code == "en":
                if re.search(r"\b" + re.escape(phrase) + r"\b", normalized):
                    return True
            elif phrase in normalized:
                return True
    return False


def contains_sensitive_keyword(text: str) -> bool:
    """Return True if the message contains sensitive-complaint keywords in en/kn/hi."""
    return _matches_phrase_map(text, SENSITIVE_KEYWORDS)


def contains_emergency_keyword(text: str) -> bool:
    """Return True if the message describes an urgent safety or medical emergency."""
    return _matches_phrase_map(text, EMERGENCY_KEYWORDS)


def is_repeated_complaint(text: str) -> bool:
    """Return True if the message indicates a repeated unresolved issue."""
    return _matches_phrase_map(text, REPEATED_UNRESOLVED_PHRASES)


def decide_status(
    *,
    is_sensitive: bool = False,
    is_emergency: bool = False,
    is_repeated_unresolved: bool = False,
    wants_human: bool = False,
    needs_clarification: bool = False,
    low_confidence: bool = False,
    has_verified_match: bool = False,
    answered: bool = False,
) -> tuple[str, bool]:
    """Return (status, escalation_required) using the Phase 6 decision table."""
    if is_sensitive or is_emergency or is_repeated_unresolved or wants_human:
        return "escalated", True
    if low_confidence:
        return "unresolved", True
    if needs_clarification:
        return "needs_information", False
    if has_verified_match and answered:
        return "resolved", False
    return "unresolved", True


def _resolve_language(language: str | None, message: str) -> str:
    """Honor an explicit supported language code; otherwise detect from script."""
    if language in ALLOWED_LANGUAGES:
        return language
    return detect_language(message)


def _resolve_conversation_id(conversation_id: str | int | None) -> str:
    """Normalize conversation_id (str or int from Member 2/4) to a non-empty string."""
    if isinstance(conversation_id, int) and not isinstance(conversation_id, bool):
        return str(conversation_id)
    if isinstance(conversation_id, str) and conversation_id.strip():
        return conversation_id.strip()
    return DEFAULT_CONVERSATION_ID


def _build_validated_response(
    conversation_id: str,
    reply: str,
    language: str,
    intent: str,
    status: str,
    sources: list[dict[str, str]],
    escalation_required: bool,
    ticket_id: str | int | None = None,
) -> dict[str, Any]:
    """Validate and serialize the response through the AgentResponse Pydantic model."""
    safe_language = language if language in ALLOWED_LANGUAGES else "en"
    safe_status = status if status in ALLOWED_STATUSES else "unresolved"
    safe_intent = intent if intent in INTENTS else "unknown"
    safe_reply = reply.strip() if isinstance(reply, str) and reply.strip() else _MESSAGES["unresolved"][safe_language]

    validated_sources = [
        SourceItem(
            title=str(item.get("title", "")).strip(),
            reference=str(item.get("reference", "")).strip(),
        )
        for item in sources
        if isinstance(item, dict) and item.get("title") and item.get("reference")
    ]

    model = AgentResponse(
        conversation_id=conversation_id,
        reply=safe_reply,
        language=safe_language,
        intent=safe_intent,
        status=safe_status,
        sources=validated_sources,
        escalation_required=bool(escalation_required),
        ticket_id=ticket_id,
    )
    return model.model_dump()


def _retrieve_relevant_faqs(
    english_query: str,
    raw_message: str,
    language: str,
    category: str | None,
    audit_trail: list[dict[str, Any]] | None = None,
) -> list[dict[str, Any]]:
    """Run category-first retrieval via search_kb with unfiltered & raw fallback."""
    safe_category = category if category in TOOL_ALLOWED_CATEGORIES else None
    faqs = search_kb(
        query=english_query,
        language=language,
        top_k=3,
        category=safe_category,
        tool_log=audit_trail,
    )["results"]
    if not faqs and safe_category:
        faqs = search_kb(
            query=english_query,
            language=language,
            top_k=3,
            category=None,
            tool_log=audit_trail,
        )["results"]
    if not faqs and raw_message.strip() and english_query.strip() != raw_message.strip():
        faqs = search_kb(
            query=raw_message,
            language=language,
            top_k=3,
            category=None,
            tool_log=audit_trail,
        )["results"]
    return faqs


def _ticket_category_for_intent(intent: str, category: str | None) -> str:
    """Resolve a whitelisted ticket category for escalation routing."""
    if category in TOOL_ALLOWED_CATEGORIES:
        return category
    if intent == "sensitive_complaint":
        return "sensitive"
    return INTENT_TO_CATEGORY.get(intent, "general")


def _escalate_and_respond(
    *,
    conversation_id: str,
    base_reply: str,
    language: str,
    intent: str,
    category: str | None,
    raw_message: str,
    escalation_reason: str,
    ticket_service: TicketService | None,
    audit_trail: list[dict[str, Any]] | None,
) -> dict[str, Any]:
    """Attempt ticket creation via create_ticket; set ticket_id only when confirmed."""
    ticket_category = _ticket_category_for_intent(intent, category)
    ticket_result = create_ticket(
        category=ticket_category,
        description=raw_message[:MAX_DESCRIPTION_LENGTH],
        language=language,
        conversation_id=conversation_id,
        escalation_reason=escalation_reason,
        ticket_service=ticket_service,
        tool_log=audit_trail,
    )
    confirmed_ticket_id = (
        ticket_result["ticket_id"]
        if ticket_result.get("success") is True and ticket_result.get("ticket_id")
        else None
    )

    reply = base_reply
    if confirmed_ticket_id is not None:
        confirm_suffix = {
            "en": f" Support ticket created (ID: {confirmed_ticket_id}).",
            "kn": f" ಸಹಾಯ ಟಿಕೆಟ್ ರಚಿಸಲಾಗಿದೆ (ID: {confirmed_ticket_id}).",
            "hi": f" सहायता टिकट बना दिया गया है (ID: {confirmed_ticket_id})।",
        }[language]
        reply = (
            base_reply.replace("; a ticket could not be created yet", "")
            .replace("; ಇನ್ನೂ ಟಿಕೆಟ್ ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ", "")
            .replace("; अभी टिकट बनाया नहीं जा सका", "")
            + confirm_suffix
        )

    return _build_validated_response(
        conversation_id=conversation_id,
        reply=reply,
        language=language,
        intent=intent,
        status="escalated",
        sources=[],
        escalation_required=True,
        ticket_id=confirmed_ticket_id,
    )


def handle_message(
    message: str,
    language: str | None = None,
    conversation_id: str | int | None = None,
    ticket_service: TicketService | None = None,
    audit_trail: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Process one user message through language, intent, RAG, and LLM grounding."""
    resolved_conversation_id = _resolve_conversation_id(conversation_id)
    raw_message = message if isinstance(message, str) else ""
    resolved_language = _resolve_language(language, raw_message)

    try:
        if not raw_message.strip():
            status, escalation_required = decide_status(needs_clarification=True)
            return _build_validated_response(
                conversation_id=resolved_conversation_id,
                reply=_MESSAGES["empty_or_clarify"][resolved_language],
                language=resolved_language,
                intent="unknown",
                status=status,
                sources=[],
                escalation_required=escalation_required,
                ticket_id=None,
            )

        keyword_sensitive = contains_sensitive_keyword(raw_message)
        keyword_emergency = contains_emergency_keyword(raw_message)
        keyword_repeated = is_repeated_complaint(raw_message)

        if keyword_sensitive or keyword_emergency:
            decide_status(
                is_sensitive=keyword_sensitive,
                is_emergency=keyword_emergency,
            )
            return _escalate_and_respond(
                conversation_id=resolved_conversation_id,
                base_reply=_MESSAGES["sensitive_escalation"][resolved_language],
                language=resolved_language,
                intent="sensitive_complaint",
                category="sensitive",
                raw_message=raw_message,
                escalation_reason="Sensitive or emergency keyword detected.",
                ticket_service=ticket_service,
                audit_trail=audit_trail,
            )

        understanding = understand_message(raw_message, language=resolved_language)
        intent = understanding["intent"]
        category = understanding["category"]

        if understanding["is_sensitive"] or intent == "sensitive_complaint":
            decide_status(is_sensitive=True)
            return _escalate_and_respond(
                conversation_id=resolved_conversation_id,
                base_reply=_MESSAGES["sensitive_escalation"][resolved_language],
                language=resolved_language,
                intent="sensitive_complaint",
                category="sensitive",
                raw_message=raw_message,
                escalation_reason="Sensitive complaint flagged during understanding.",
                ticket_service=ticket_service,
                audit_trail=audit_trail,
            )

        if understanding["wants_human"] or intent == "human_request":
            decide_status(wants_human=True)
            return _escalate_and_respond(
                conversation_id=resolved_conversation_id,
                base_reply=_MESSAGES["human_escalation"][resolved_language],
                language=resolved_language,
                intent="human_request",
                category=category,
                raw_message=raw_message,
                escalation_reason="User requested human staff assistance.",
                ticket_service=ticket_service,
                audit_trail=audit_trail,
            )

        if keyword_repeated:
            decide_status(is_repeated_unresolved=True)
            return _escalate_and_respond(
                conversation_id=resolved_conversation_id,
                base_reply=_MESSAGES["repeated_escalation"][resolved_language],
                language=resolved_language,
                intent=intent,
                category=category,
                raw_message=raw_message,
                escalation_reason="Repeated unresolved complaint.",
                ticket_service=ticket_service,
                audit_trail=audit_trail,
            )

        if understanding["llm_failed"]:
            status, escalation_required = decide_status(low_confidence=True)
            return _build_validated_response(
                conversation_id=resolved_conversation_id,
                reply=_MESSAGES["llm_fallback"][resolved_language],
                language=resolved_language,
                intent=intent,
                status=status,
                sources=[],
                escalation_required=escalation_required,
                ticket_id=None,
            )

        if understanding["needs_clarification"]:
            status, escalation_required = decide_status(needs_clarification=True)
            clarifier = understanding.get("clarifying_question") or _MESSAGES["empty_or_clarify"][resolved_language]
            return _build_validated_response(
                conversation_id=resolved_conversation_id,
                reply=clarifier,
                language=resolved_language,
                intent=intent,
                status=status,
                sources=[],
                escalation_required=escalation_required,
                ticket_id=None,
            )

        faqs = _retrieve_relevant_faqs(
            english_query=understanding["english_search_query"],
            raw_message=raw_message,
            language=resolved_language,
            category=category,
            audit_trail=audit_trail,
        )

        if not faqs:
            if intent == "general_query":
                status, escalation_required = decide_status(needs_clarification=True)
                return _build_validated_response(
                    conversation_id=resolved_conversation_id,
                    reply=_MESSAGES["empty_or_clarify"][resolved_language],
                    language=resolved_language,
                    intent="general_query",
                    status=status,
                    sources=[],
                    escalation_required=escalation_required,
                    ticket_id=None,
                )
            status, escalation_required = decide_status(has_verified_match=False)
            return _build_validated_response(
                conversation_id=resolved_conversation_id,
                reply=_MESSAGES["unresolved"][resolved_language],
                language=resolved_language,
                intent=intent,
                status=status,
                sources=[],
                escalation_required=escalation_required,
                ticket_id=None,
            )

        system_prompt, user_prompt = build_answer_prompts(
            message=raw_message,
            faqs=faqs,
            target_language=resolved_language,
        )
        try:
            answer_payload = call_llm_json(
                system_prompt=system_prompt,
                user_prompt=user_prompt,
            )
        except LLMError:
            status, escalation_required = decide_status(low_confidence=True)
            return _build_validated_response(
                conversation_id=resolved_conversation_id,
                reply=_MESSAGES["llm_fallback"][resolved_language],
                language=resolved_language,
                intent=intent,
                status=status,
                sources=[],
                escalation_required=escalation_required,
                ticket_id=None,
            )

        answered = bool(answer_payload.get("answered"))
        reply_text = str(answer_payload.get("reply") or "").strip()
        if not reply_text:
            status, escalation_required = decide_status(has_verified_match=True, answered=False)
            return _build_validated_response(
                conversation_id=resolved_conversation_id,
                reply=_MESSAGES["unresolved"][resolved_language],
                language=resolved_language,
                intent=intent,
                status=status,
                sources=[],
                escalation_required=escalation_required,
                ticket_id=None,
            )

        status, escalation_required = decide_status(
            has_verified_match=True,
            answered=answered,
        )
        if status != "resolved":
            return _build_validated_response(
                conversation_id=resolved_conversation_id,
                reply=reply_text,
                language=resolved_language,
                intent=intent,
                status=status,
                sources=[],
                escalation_required=escalation_required,
                ticket_id=None,
            )

        sources = [
            {"title": faq["title"], "reference": faq["reference"]}
            for faq in faqs
            if faq.get("title") and faq.get("reference")
        ]
        return _build_validated_response(
            conversation_id=resolved_conversation_id,
            reply=reply_text,
            language=resolved_language,
            intent=intent,
            status=status,
            sources=sources,
            escalation_required=escalation_required,
            ticket_id=None,
        )
    except Exception:  # noqa: BLE001 - never leak unhandled errors to backend
        return _build_validated_response(
            conversation_id=resolved_conversation_id,
            reply=_MESSAGES["llm_fallback"][resolved_language],
            language=resolved_language,
            intent="unknown",
            status="unresolved",
            sources=[],
            escalation_required=True,
            ticket_id=None,
        )
