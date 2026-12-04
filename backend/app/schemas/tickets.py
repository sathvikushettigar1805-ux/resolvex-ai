"""Pydantic v2 schemas for the ResolveX ticket endpoints."""

from enum import Enum

from pydantic import Field, field_validator

from app.schemas.chat import (
    Language,
    StrictSchema,
    validate_language_code,
    validate_non_empty_text,
)


class TicketStatus(str, Enum):
    """Allowed lifecycle statuses for a service ticket."""

    OPEN = "open"
    IN_PROGRESS = "in_progress"
    ESCALATED = "escalated"
    RESOLVED = "resolved"
    CLOSED = "closed"


class TicketCreateRequest(StrictSchema):
    """Incoming payload for POST /api/tickets."""

    conversation_id: str = Field(
        ...,
        description="Identifier of the conversation associated with this ticket.",
    )
    category: str = Field(
        ...,
        description="Service category for the ticket (for example, examination).",
    )
    description: str = Field(
        ...,
        description="Detailed non-empty description of the issue.",
    )
    preferred_language: Language = Field(
        default=Language.EN,
        description="Preferred communication language (en, kn, or hi).",
    )

    @field_validator("conversation_id")
    @classmethod
    def validate_conversation_id(cls, value: str) -> str:
        return validate_non_empty_text(value, "Conversation ID")

    @field_validator("category")
    @classmethod
    def validate_category(cls, value: str) -> str:
        return validate_non_empty_text(value, "Category")

    @field_validator("description")
    @classmethod
    def validate_description(cls, value: str) -> str:
        return validate_non_empty_text(value, "Description")

    @field_validator("preferred_language", mode="before")
    @classmethod
    def validate_preferred_language(cls, value: object) -> Language:
        return validate_language_code(value)


class TicketResponse(StrictSchema):
    """Ticket representation returned by ticket endpoints using agreed fields."""

    ticket_id: str = Field(..., description="Unique identifier of the ticket.")
    conversation_id: str = Field(..., description="Associated conversation identifier.")
    category: str = Field(..., description="Service category of the ticket.")
    description: str = Field(..., description="Issue description.")
    preferred_language: Language = Field(..., description="Preferred language (en, kn, or hi).")
    status: TicketStatus = Field(..., description="Current lifecycle status of the ticket.")

    @field_validator("ticket_id")
    @classmethod
    def validate_ticket_id(cls, value: str) -> str:
        return validate_non_empty_text(value, "Ticket ID")

    @field_validator("conversation_id")
    @classmethod
    def validate_conversation_id(cls, value: str) -> str:
        return validate_non_empty_text(value, "Conversation ID")

    @field_validator("category")
    @classmethod
    def validate_category(cls, value: str) -> str:
        return validate_non_empty_text(value, "Category")

    @field_validator("description")
    @classmethod
    def validate_description(cls, value: str) -> str:
        return validate_non_empty_text(value, "Description")

    @field_validator("preferred_language", mode="before")
    @classmethod
    def validate_preferred_language(cls, value: object) -> Language:
        return validate_language_code(value)


class TicketUpdateRequest(StrictSchema):
    """Incoming payload for PATCH /api/tickets/{ticket_id} using agreed fields."""

    status: TicketStatus = Field(
        ...,
        description="Updated lifecycle status (open, in_progress, escalated, resolved, closed).",
    )
