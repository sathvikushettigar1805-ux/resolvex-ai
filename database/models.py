"""Shared data models and constrained values for the database module."""

from dataclasses import dataclass
from enum import Enum
from typing import List, Optional


class TicketStatus(str, Enum):
    """Allowed lifecycle states for a service ticket."""

    OPEN = "open"
    IN_PROGRESS = "in_progress"
    ESCALATED = "escalated"
    RESOLVED = "resolved"
    CLOSED = "closed"


class ChatResolutionStatus(str, Enum):
    """Allowed resolution states for a chat response."""

    RESOLVED = "resolved"
    NEEDS_INFORMATION = "needs_information"
    ESCALATED = "escalated"
    UNRESOLVED = "unresolved"


class Language(str, Enum):
    """Languages supported by the shared service contract."""

    ENGLISH = "en"
    KANNADA = "kn"
    HINDI = "hi"


@dataclass(frozen=True)
class Conversation:
    id: int
    preferred_language: Language
    created_at: str
    updated_at: str


@dataclass(frozen=True)
class Message:
    id: int
    conversation_id: int
    sender: str
    content: str
    language: Language
    intent: Optional[str]
    status: Optional[ChatResolutionStatus]
    sources_json: Optional[str]
    created_at: str


@dataclass(frozen=True)
class Ticket:
    id: int
    conversation_id: int
    category: str
    description: str
    preferred_language: Language
    status: TicketStatus
    assigned_department: Optional[str]
    escalation_reason: Optional[str]
    created_at: str
    updated_at: str


@dataclass(frozen=True)
class Department:
    id: int
    name: str
    contact_email: str
    categories_handled: List[str]


@dataclass(frozen=True)
class AuditLog:
    id: int
    timestamp: str
    conversation_id: Optional[int]
    ticket_id: Optional[int]
    event_type: str
    action_performed: str
    source_references: Optional[str]
    escalation_event: bool
    outcome: Optional[str]
