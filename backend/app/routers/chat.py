"""FastAPI chat route integrating Member 3's AI agent with SQLite persistence."""

from contextlib import closing
from pathlib import Path
import sqlite3
import sys
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, status

PROJECT_ROOT = Path(__file__).resolve().parents[3]
AI_AGENT_DIR = PROJECT_ROOT / "ai-agent"
for _path in (str(PROJECT_ROOT), str(AI_AGENT_DIR)):
    if _path not in sys.path:
        sys.path.insert(0, _path)

from agent import handle_message  # noqa: E402
from app.routers.tickets import get_db_path  # noqa: E402
from app.schemas import ChatRequest, ChatResponse, SourceReference  # noqa: E402
from database.db import (  # noqa: E402
    add_message,
    create_conversation,
    create_ticket as db_create_ticket,
    get_ticket_by_id as db_get_ticket_by_id,
    log_audit_event,
)
from tools import TicketService  # noqa: E402

router = APIRouter(prefix="/api/chat", tags=["Chat"])


def _parse_positive_int(value: str | int) -> Optional[int]:
    """Convert a string or integer ID into a positive int, or return None."""
    if isinstance(value, bool):
        return None
    if isinstance(value, int):
        return value if value > 0 else None
    if isinstance(value, str):
        cleaned = value.strip()
        if cleaned.isdigit():
            parsed = int(cleaned)
            return parsed if parsed > 0 else None
    return None


def _conversation_exists(conversation_id: int, db_path: Path) -> bool:
    """Return True if a conversation row exists in SQLite."""
    with closing(sqlite3.connect(str(db_path))) as connection:
        row = connection.execute(
            "SELECT 1 FROM conversations WHERE id = ?",
            (conversation_id,),
        ).fetchone()
    return row is not None


class DatabaseTicketService(TicketService):
    """TicketService adapter backed by ResolveX's SQLite database helpers."""

    def __init__(self, db_path: Path) -> None:
        self.db_path = db_path

    def create_ticket(
        self,
        conversation_id: str | int,
        category: str,
        description: str,
        language: str,
        escalation_reason: str | None = None,
    ) -> dict[str, Any]:
        conv_id = _parse_positive_int(conversation_id)
        if conv_id is None:
            return {
                "success": False,
                "ticket_id": None,
                "error": f"Invalid conversation_id '{conversation_id}'.",
            }
        try:
            ticket = db_create_ticket(
                conversation_id=conv_id,
                category=category,
                description=description,
                preferred_language=language,
                status="escalated",
                escalation_reason=escalation_reason,
                db_path=self.db_path,
            )
        except Exception as exc:  # noqa: BLE001 - return structured failure to agent
            return {
                "success": False,
                "ticket_id": None,
                "error": str(exc),
            }

        ticket_id = _parse_positive_int(ticket.get("id"))
        if ticket_id is None:
            return {
                "success": False,
                "ticket_id": None,
                "error": "Database did not return a valid ticket ID.",
            }
        return {
            "success": True,
            "ticket_id": ticket_id,
            "error": None,
        }

    def get_ticket(self, ticket_id: str | int) -> dict[str, Any]:
        parsed_id = _parse_positive_int(ticket_id)
        if parsed_id is None:
            return {
                "success": False,
                "ticket": None,
                "error": f"Invalid ticket_id '{ticket_id}'.",
            }
        try:
            ticket = db_get_ticket_by_id(parsed_id, db_path=self.db_path)
        except Exception as exc:  # noqa: BLE001
            return {
                "success": False,
                "ticket": None,
                "error": str(exc),
            }
        if ticket is None:
            return {
                "success": False,
                "ticket": None,
                "error": f"Ticket {parsed_id} not found.",
            }
        return {
            "success": True,
            "ticket": ticket,
            "error": None,
        }


@router.post("", response_model=ChatResponse)
def chat_endpoint(
    payload: ChatRequest,
    db_path: Path = Depends(get_db_path),
) -> ChatResponse:
    """Process one multilingual chat turn via the AI agent and persist history/audit."""
    requested_language = payload.language.value if payload.language is not None else None

    if payload.conversation_id is None:
        conversation = create_conversation(
            preferred_language=requested_language or "en",
            db_path=db_path,
        )
        conversation_id = int(conversation["id"])
    else:
        if not _conversation_exists(payload.conversation_id, db_path):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Conversation {payload.conversation_id} not found.",
            )
        conversation_id = payload.conversation_id

    try:
        add_message(
            conversation_id=conversation_id,
            sender="user",
            content=payload.message,
            language=requested_language or "en",
            db_path=db_path,
        )
    except sqlite3.IntegrityError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Conversation {conversation_id} not found.",
        ) from exc

    audit_trail: list[dict[str, Any]] = []
    ticket_service = DatabaseTicketService(db_path=db_path)
    ai_result = handle_message(
        message=payload.message,
        language=requested_language,
        conversation_id=conversation_id,
        ticket_service=ticket_service,
        audit_trail=audit_trail,
    )

    resolved_ticket_id = (
        _parse_positive_int(ai_result["ticket_id"])
        if ai_result.get("ticket_id") is not None
        else None
    )
    raw_sources = ai_result.get("sources") or []
    sources = [
        SourceReference(
            title=str(item["title"]),
            reference=str(item["reference"]),
        )
        for item in raw_sources
        if isinstance(item, dict) and item.get("title") and item.get("reference")
    ]
    serialized_sources = [source.model_dump() for source in sources]

    add_message(
        conversation_id=conversation_id,
        sender="assistant",
        content=str(ai_result["reply"]),
        language=str(ai_result["language"]),
        intent=str(ai_result["intent"]),
        status=str(ai_result["status"]),
        sources_json=serialized_sources if serialized_sources else None,
        db_path=db_path,
    )

    source_refs = [source.reference for source in sources]
    log_audit_event(
        event_type="chat_response",
        action_performed=(
            f"Processed chat message (intent={ai_result['intent']}, "
            f"status={ai_result['status']})."
        ),
        conversation_id=conversation_id,
        ticket_id=resolved_ticket_id,
        source_references=source_refs if source_refs else None,
        escalation_event=bool(ai_result["escalation_required"]),
        outcome=f"status={ai_result['status']}",
        db_path=db_path,
    )

    if resolved_ticket_id is not None:
        log_audit_event(
            event_type="ticket_created",
            action_performed=(
                f"Created escalated ticket {resolved_ticket_id} from chat "
                f"conversation {conversation_id}."
            ),
            conversation_id=conversation_id,
            ticket_id=resolved_ticket_id,
            source_references=source_refs if source_refs else None,
            escalation_event=True,
            outcome=f"ticket_id={resolved_ticket_id}",
            db_path=db_path,
        )
    elif any(
        entry.get("tool") == "create_ticket" and not entry.get("success")
        for entry in audit_trail
    ):
        failed_errors = [
            str(entry.get("error") or "Ticket creation failed")
            for entry in audit_trail
            if entry.get("tool") == "create_ticket" and not entry.get("success")
        ]
        log_audit_event(
            event_type="ticket_creation_failed",
            action_performed=(
                f"Attempted ticket creation for conversation {conversation_id} "
                "but database confirmation failed."
            ),
            conversation_id=conversation_id,
            ticket_id=None,
            escalation_event=True,
            outcome="; ".join(failed_errors),
            db_path=db_path,
        )

    return ChatResponse(
        conversation_id=conversation_id,
        reply=str(ai_result["reply"]),
        language=ai_result["language"],
        intent=str(ai_result["intent"]),
        status=ai_result["status"],
        sources=sources,
        escalation_required=bool(ai_result["escalation_required"]),
        ticket_id=resolved_ticket_id,
    )
