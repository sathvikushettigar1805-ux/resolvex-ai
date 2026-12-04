"""Pydantic v2 request and response schemas for the ResolveX API."""

from app.schemas.audit import AuditLogResponse
from app.schemas.chat import (
    ChatRequest,
    ChatResponse,
    ChatStatus,
    Language,
    SourceReference,
)
from app.schemas.tickets import (
    DEPARTMENT_CODE_TO_DB_NAME,
    DB_NAME_TO_DEPARTMENT_CODE,
    DepartmentCode,
    TicketCreateRequest,
    TicketListResponse,
    TicketResponse,
    TicketStatus,
    TicketUpdateRequest,
    db_name_to_department_code,
    department_code_to_db_name,
)

__all__ = [
    "AuditLogResponse",
    "ChatRequest",
    "ChatResponse",
    "ChatStatus",
    "DB_NAME_TO_DEPARTMENT_CODE",
    "DEPARTMENT_CODE_TO_DB_NAME",
    "DepartmentCode",
    "Language",
    "SourceReference",
    "TicketCreateRequest",
    "TicketListResponse",
    "TicketResponse",
    "TicketStatus",
    "TicketUpdateRequest",
    "db_name_to_department_code",
    "department_code_to_db_name",
]
