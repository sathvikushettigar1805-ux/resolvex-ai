"""Whitelisted agent tools and ticket service adapter interface."""

from abc import ABC, abstractmethod
from datetime import datetime, timezone
from typing import Any

from retrieval import search_knowledge

ALLOWED_TOOLS = ("search_kb", "create_ticket", "get_ticket")
ALLOWED_LANGUAGES = ("en", "kn", "hi")
ALLOWED_CATEGORIES = (
    "examination",
    "scholarship",
    "attendance",
    "fees",
    "hostel",
    "admission",
    "college_contacts",
    "general",
    "sensitive",
)
MAX_DESCRIPTION_LENGTH = 1000

_TOOL_AUDIT_LOGS: list[dict[str, Any]] = []


def _record_tool_call(
    tool_log: list[dict[str, Any]] | None,
    tool_name: str,
    arguments: dict[str, Any],
    outcome: dict[str, Any],
) -> None:
    """Append a structured tool-call audit entry without leaking secrets."""
    entry = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "tool": tool_name,
        "arguments": arguments,
        "success": bool(outcome.get("success")),
        "error": outcome.get("error"),
    }
    _TOOL_AUDIT_LOGS.append(entry)
    if tool_log is not None:
        tool_log.append(entry)


def get_tool_logs() -> list[dict[str, Any]]:
    """Return a shallow copy of recorded tool calls."""
    return list(_TOOL_AUDIT_LOGS)


def clear_tool_logs() -> None:
    """Clear the module-level tool audit log (useful in tests)."""
    _TOOL_AUDIT_LOGS.clear()


class TicketService(ABC):
    """Adapter interface for backend/database ticket operations."""

    @abstractmethod
    def create_ticket(
        self,
        conversation_id: str | int,
        category: str,
        description: str,
        language: str,
        escalation_reason: str | None = None,
    ) -> dict[str, Any]:
        """Create a support ticket and return {success, ticket_id, error}."""

    @abstractmethod
    def get_ticket(self, ticket_id: str | int) -> dict[str, Any]:
        """Fetch an existing ticket and return {success, ticket, error}."""


class UnconfiguredTicketService(TicketService):
    """Safe default stub until Member 2/4 confirms the live ticket integration (C4/C8)."""

    def create_ticket(
        self,
        conversation_id: str | int,
        category: str,
        description: str,
        language: str,
        escalation_reason: str | None = None,
    ) -> dict[str, Any]:
        return {
            "success": False,
            "ticket_id": None,
            "error": "Ticket service is not connected yet.",
        }

    def get_ticket(self, ticket_id: str | int) -> dict[str, Any]:
        return {
            "success": False,
            "ticket": None,
            "error": "Ticket service is not connected yet.",
        }


class MockTicketService(TicketService):
    """In-memory mock ticket service for testing (clearly marked as mock)."""

    def __init__(self) -> None:
        self._counter = 0
        self._tickets: dict[str, dict[str, Any]] = {}

    def create_ticket(
        self,
        conversation_id: str | int,
        category: str,
        description: str,
        language: str,
        escalation_reason: str | None = None,
    ) -> dict[str, Any]:
        self._counter += 1
        ticket_id = f"TKT-MOCK-{self._counter:03d}"
        self._tickets[ticket_id] = {
            "ticket_id": ticket_id,
            "conversation_id": str(conversation_id),
            "category": category,
            "description": description,
            "language": language,
            "escalation_reason": escalation_reason,
            "status": "escalated",
            "mock": True,
        }
        return {
            "success": True,
            "ticket_id": ticket_id,
            "error": None,
        }

    def get_ticket(self, ticket_id: str | int) -> dict[str, Any]:
        record = self._tickets.get(str(ticket_id))
        if record is None:
            return {
                "success": False,
                "ticket": None,
                "error": f"Mock ticket '{ticket_id}' not found.",
            }
        return {
            "success": True,
            "ticket": dict(record),
            "error": None,
        }


def search_kb(
    query: str,
    language: str | None = None,
    top_k: int = 3,
    category: str | None = None,
    tool_log: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Whitelisted knowledge-base search tool wrapping retrieval.search_knowledge."""
    if not isinstance(query, str) or not query.strip():
        outcome = {"success": False, "results": [], "error": "Query must be a non-empty string."}
        _record_tool_call(tool_log, "search_kb", {"query": query, "language": language}, outcome)
        return outcome

    if language is not None and language not in ALLOWED_LANGUAGES:
        outcome = {
            "success": False,
            "results": [],
            "error": f"Invalid language '{language}'. Allowed: {', '.join(ALLOWED_LANGUAGES)}.",
        }
        _record_tool_call(tool_log, "search_kb", {"query": query, "language": language}, outcome)
        return outcome

    if category is not None and category not in ALLOWED_CATEGORIES:
        outcome = {
            "success": False,
            "results": [],
            "error": f"Invalid category '{category}'.",
        }
        _record_tool_call(tool_log, "search_kb", {"query": query, "category": category}, outcome)
        return outcome

    safe_top_k = max(1, min(int(top_k), 10))
    results = search_knowledge(
        query=query.strip(),
        language=language,
        top_k=safe_top_k,
        category=category,
    )
    outcome = {"success": True, "results": results, "error": None}
    _record_tool_call(
        tool_log,
        "search_kb",
        {"query": query.strip(), "language": language, "category": category, "top_k": safe_top_k},
        outcome,
    )
    return outcome


def create_ticket(
    category: str,
    description: str,
    language: str = "en",
    conversation_id: str | int = "conv_001",
    escalation_reason: str | None = None,
    ticket_service: TicketService | None = None,
    tool_log: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Validate arguments and create a ticket through the TicketService interface."""
    normalized_category = category.strip().lower() if isinstance(category, str) else ""
    if normalized_category not in ALLOWED_CATEGORIES:
        outcome = {
            "success": False,
            "ticket_id": None,
            "error": (
                f"Invalid category '{category}'. Must be one of: "
                + ", ".join(ALLOWED_CATEGORIES)
            ),
        }
        _record_tool_call(
            tool_log,
            "create_ticket",
            {"category": category, "language": language},
            outcome,
        )
        return outcome

    if not isinstance(description, str) or not description.strip():
        outcome = {
            "success": False,
            "ticket_id": None,
            "error": "Description must be a non-empty string.",
        }
        _record_tool_call(
            tool_log,
            "create_ticket",
            {"category": normalized_category, "language": language},
            outcome,
        )
        return outcome

    cleaned_description = description.strip()
    if len(cleaned_description) > MAX_DESCRIPTION_LENGTH:
        outcome = {
            "success": False,
            "ticket_id": None,
            "error": f"Description exceeds maximum length of {MAX_DESCRIPTION_LENGTH} characters.",
        }
        _record_tool_call(
            tool_log,
            "create_ticket",
            {"category": normalized_category, "language": language},
            outcome,
        )
        return outcome

    if language not in ALLOWED_LANGUAGES:
        outcome = {
            "success": False,
            "ticket_id": None,
            "error": f"Invalid language '{language}'. Allowed: {', '.join(ALLOWED_LANGUAGES)}.",
        }
        _record_tool_call(
            tool_log,
            "create_ticket",
            {"category": normalized_category, "language": language},
            outcome,
        )
        return outcome

    service = ticket_service or UnconfiguredTicketService()
    try:
        raw_result = service.create_ticket(
            conversation_id=conversation_id,
            category=normalized_category,
            description=cleaned_description,
            language=language,
            escalation_reason=escalation_reason,
        )
    except Exception as exc:  # noqa: BLE001 - prevent ticket service crashes from leaking
        outcome = {
            "success": False,
            "ticket_id": None,
            "error": f"Ticket service error: {exc}",
        }
        _record_tool_call(
            tool_log,
            "create_ticket",
            {"category": normalized_category, "language": language},
            outcome,
        )
        return outcome

    confirmed_id = raw_result.get("ticket_id") if isinstance(raw_result, dict) else None
    is_success = bool(isinstance(raw_result, dict) and raw_result.get("success") is True and confirmed_id)

    if not is_success:
        error_msg = (
            raw_result.get("error")
            if isinstance(raw_result, dict) and raw_result.get("error")
            else "Ticket creation was not confirmed."
        )
        outcome = {"success": False, "ticket_id": None, "error": str(error_msg)}
    else:
        outcome = {"success": True, "ticket_id": confirmed_id, "error": None}

    _record_tool_call(
        tool_log,
        "create_ticket",
        {
            "conversation_id": str(conversation_id),
            "category": normalized_category,
            "language": language,
        },
        outcome,
    )
    return outcome


def get_ticket(
    ticket_id: str | int,
    ticket_service: TicketService | None = None,
    tool_log: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Validate ticket_id and retrieve ticket details via the TicketService interface."""
    if isinstance(ticket_id, bool) or (
        not isinstance(ticket_id, (str, int))
        or (isinstance(ticket_id, str) and not ticket_id.strip())
        or (isinstance(ticket_id, int) and ticket_id <= 0)
    ):
        outcome = {"success": False, "ticket": None, "error": "Invalid ticket_id."}
        _record_tool_call(tool_log, "get_ticket", {"ticket_id": ticket_id}, outcome)
        return outcome

    service = ticket_service or UnconfiguredTicketService()
    try:
        raw_result = service.get_ticket(ticket_id)
    except Exception as exc:  # noqa: BLE001
        outcome = {"success": False, "ticket": None, "error": f"Ticket service error: {exc}"}
        _record_tool_call(tool_log, "get_ticket", {"ticket_id": ticket_id}, outcome)
        return outcome

    if isinstance(raw_result, dict) and raw_result.get("success") is True and raw_result.get("ticket"):
        outcome = {"success": True, "ticket": raw_result["ticket"], "error": None}
    else:
        error_msg = (
            raw_result.get("error")
            if isinstance(raw_result, dict) and raw_result.get("error")
            else "Ticket not found."
        )
        outcome = {"success": False, "ticket": None, "error": str(error_msg)}

    _record_tool_call(tool_log, "get_ticket", {"ticket_id": ticket_id}, outcome)
    return outcome
