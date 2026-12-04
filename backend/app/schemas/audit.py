"""Pydantic v2 schemas for the ResolveX audit endpoint."""

import json
from typing import Any, Mapping, Optional, Union

from pydantic import Field, field_validator

from app.schemas.chat import (
    StrictSchema,
    validate_integer_input,
    validate_non_empty_text,
)


def parse_source_references(
    value: object,
) -> Optional[Union[list[Any], dict[str, Any], str]]:
    """Safely parse JSON-serialized source references while preserving plain strings."""
    if value is None:
        return None
    if isinstance(value, (list, dict)):
        return value
    if isinstance(value, str):
        cleaned = value.strip()
        if not cleaned:
            return None
        if cleaned[0] in ("[", "{"):
            try:
                parsed = json.loads(cleaned)
                if isinstance(parsed, (list, dict)):
                    return parsed
            except json.JSONDecodeError:
                pass
        return cleaned
    raise ValueError("Source references must be a list, dictionary, string, or null.")


class AuditLogResponse(StrictSchema):
    """Audit event representation returned by GET /api/audit."""

    audit_id: int = Field(
        ...,
        gt=0,
        description="Positive integer identifier of the audit event.",
    )
    timestamp: str = Field(..., description="Timestamp when the audit event was recorded.")
    conversation_id: Optional[int] = Field(
        default=None,
        gt=0,
        description="Related conversation ID, or null if not associated.",
    )
    ticket_id: Optional[int] = Field(
        default=None,
        gt=0,
        description="Related ticket ID, or null if not associated.",
    )
    event_type: str = Field(..., description="Category/type of the audited event.")
    action_performed: str = Field(..., description="Description of the action performed.")
    source_references: Optional[Union[list[Any], dict[str, Any], str]] = Field(
        default=None,
        description="Grounding source references associated with the event.",
    )
    escalation_event: bool = Field(
        default=False,
        description="Whether this audit record represents an escalation event.",
    )
    outcome: Optional[str] = Field(
        default=None,
        description="Recorded outcome of the action, if any.",
    )

    @field_validator("audit_id", mode="before")
    @classmethod
    def validate_audit_id(cls, value: object) -> object:
        return validate_integer_input(value, "Audit ID")

    @field_validator("conversation_id", mode="before")
    @classmethod
    def validate_conversation_id(cls, value: object) -> object:
        return validate_integer_input(value, "Conversation ID")

    @field_validator("ticket_id", mode="before")
    @classmethod
    def validate_ticket_id(cls, value: object) -> object:
        return validate_integer_input(value, "Ticket ID")

    @field_validator("timestamp")
    @classmethod
    def validate_timestamp(cls, value: str) -> str:
        return validate_non_empty_text(value, "Timestamp")

    @field_validator("event_type")
    @classmethod
    def validate_event_type(cls, value: str) -> str:
        return validate_non_empty_text(value, "Event type")

    @field_validator("action_performed")
    @classmethod
    def validate_action_performed(cls, value: str) -> str:
        return validate_non_empty_text(value, "Action performed")

    @field_validator("source_references", mode="before")
    @classmethod
    def validate_source_references(
        cls, value: object
    ) -> Optional[Union[list[Any], dict[str, Any], str]]:
        return parse_source_references(value)

    @field_validator("outcome")
    @classmethod
    def validate_outcome(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        return validate_non_empty_text(value, "Outcome")

    @classmethod
    def from_db_record(cls, record: Mapping[str, Any]) -> "AuditLogResponse":
        """Build an AuditLogResponse from a database/db.py audit dictionary."""
        return cls(
            audit_id=record["id"],
            timestamp=record["timestamp"],
            conversation_id=record.get("conversation_id"),
            ticket_id=record.get("ticket_id"),
            event_type=record["event_type"],
            action_performed=record["action_performed"],
            source_references=record.get("source_references"),
            escalation_event=record.get("escalation_event", False),
            outcome=record.get("outcome"),
        )
