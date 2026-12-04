"""Pydantic v2 schemas for the ResolveX chat endpoint."""

from enum import Enum
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator


class StrictSchema(BaseModel):
    """Base schema that rejects any unexpected fields."""

    model_config = ConfigDict(extra="forbid")


class Language(str, Enum):
    """Languages supported by the ResolveX service contract."""

    EN = "en"
    KN = "kn"
    HI = "hi"


class ChatStatus(str, Enum):
    """Allowed resolution statuses returned by the chat endpoint."""

    RESOLVED = "resolved"
    NEEDS_INFORMATION = "needs_information"
    ESCALATED = "escalated"
    UNRESOLVED = "unresolved"


def validate_non_empty_text(value: str, field_label: str) -> str:
    """Ensure required text fields are not empty or whitespace-only."""
    cleaned = value.strip()
    if not cleaned:
        raise ValueError(f"{field_label} must not be empty.")
    return cleaned


def validate_language_code(value: object) -> Language:
    """Validate that a language value matches one of en, kn, or hi."""
    if isinstance(value, Language):
        return value
    if isinstance(value, str):
        normalized = value.strip()
        try:
            return Language(normalized)
        except ValueError:
            pass
    supported = ", ".join(lang.value for lang in Language)
    raise ValueError(
        f"Unsupported language '{value}'. Supported values are: {supported}."
    )


def validate_integer_input(value: object, field_label: str) -> object:
    """Reject booleans, floats, and strings before Pydantic integer coercion."""
    if value is None:
        return None
    if isinstance(value, bool):
        raise ValueError(f"{field_label} must be an integer, not a boolean.")
    if isinstance(value, float):
        raise ValueError(f"{field_label} must be an integer, not a float.")
    if not isinstance(value, int):
        raise ValueError(f"{field_label} must be an integer.")
    return value


class SourceReference(StrictSchema):
    """Citation to a knowledge-base source used to answer a request."""

    title: str = Field(..., description="Human-readable title of the referenced source.")
    reference: str = Field(..., description="Canonical identifier of the referenced source.")

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        return validate_non_empty_text(value, "Source title")

    @field_validator("reference")
    @classmethod
    def validate_reference(cls, value: str) -> str:
        return validate_non_empty_text(value, "Source reference")


class ChatRequest(StrictSchema):
    """Incoming payload for POST /api/chat."""

    message: str = Field(..., description="User's service request message.")
    language: Optional[Language] = Field(
        default=None,
        description=(
            "Optional response language (en, kn, or hi). "
            "When omitted or null, the AI agent detects the language automatically."
        ),
    )
    conversation_id: Optional[int] = Field(
        default=None,
        gt=0,
        description="Existing conversation ID (positive integer), or null to start a new conversation.",
    )

    @field_validator("message")
    @classmethod
    def validate_message(cls, value: str) -> str:
        return validate_non_empty_text(value, "Message")

    @field_validator("language", mode="before")
    @classmethod
    def validate_language(cls, value: object) -> Optional[Language]:
        if value is None:
            return None
        return validate_language_code(value)

    @field_validator("conversation_id", mode="before")
    @classmethod
    def validate_conversation_id(cls, value: object) -> object:
        return validate_integer_input(value, "Conversation ID")


class ChatResponse(StrictSchema):
    """Response payload returned by POST /api/chat."""

    conversation_id: int = Field(
        ...,
        gt=0,
        description="Positive integer identifier for the conversation.",
    )
    reply: str = Field(..., description="Assistant reply in the requested language.")
    language: Language = Field(..., description="Language code of the reply.")
    intent: str = Field(..., description="Detected service intent label.")
    status: ChatStatus = Field(..., description="Resolution outcome of the chat turn.")
    sources: list[SourceReference] = Field(
        default_factory=list,
        description="Knowledge-base citations supporting the reply.",
    )
    escalation_required: bool = Field(
        default=False,
        description="Whether the issue requires escalation to human staff.",
    )
    ticket_id: Optional[int] = Field(
        default=None,
        gt=0,
        description="Linked positive integer ticket identifier if a ticket was created, otherwise null.",
    )

    @field_validator("conversation_id", mode="before")
    @classmethod
    def validate_conversation_id(cls, value: object) -> object:
        return validate_integer_input(value, "Conversation ID")

    @field_validator("reply")
    @classmethod
    def validate_reply(cls, value: str) -> str:
        return validate_non_empty_text(value, "Reply")

    @field_validator("intent")
    @classmethod
    def validate_intent(cls, value: str) -> str:
        return validate_non_empty_text(value, "Intent")

    @field_validator("language", mode="before")
    @classmethod
    def validate_language(cls, value: object) -> Language:
        return validate_language_code(value)

    @field_validator("ticket_id", mode="before")
    @classmethod
    def validate_ticket_id(cls, value: object) -> object:
        return validate_integer_input(value, "Ticket ID")
