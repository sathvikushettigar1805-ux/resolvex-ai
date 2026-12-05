"""Pydantic v2 schemas for the ResolveX ticket endpoints."""

from enum import Enum
from typing import Any, Mapping, Optional

from pydantic import Field, field_validator, model_validator

from app.schemas.chat import (
    Language,
    StrictSchema,
    validate_integer_input,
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


class DepartmentCode(str, Enum):
    """Stable API department codes mapped to seeded database department names."""

    EXAMINATION_CELL = "examination_cell"
    SCHOLARSHIP_OFFICE = "scholarship_office"
    ATTENDANCE_OFFICE = "attendance_office"
    ACCOUNTS_OFFICE = "accounts_office"
    HOSTEL_OFFICE = "hostel_office"
    ADMISSIONS_OFFICE = "admissions_office"
    COLLEGE_SERVICE_DESK = "college_service_desk"


DEPARTMENT_CODE_TO_DB_NAME: dict[DepartmentCode, str] = {
    DepartmentCode.EXAMINATION_CELL: "Examination Cell",
    DepartmentCode.SCHOLARSHIP_OFFICE: "Scholarship Office",
    DepartmentCode.ATTENDANCE_OFFICE: "Attendance Office",
    DepartmentCode.ACCOUNTS_OFFICE: "Accounts Office",
    DepartmentCode.HOSTEL_OFFICE: "Hostel Office",
    DepartmentCode.ADMISSIONS_OFFICE: "Admissions Office",
    DepartmentCode.COLLEGE_SERVICE_DESK: "College Service Desk",
}

DB_NAME_TO_DEPARTMENT_CODE: dict[str, DepartmentCode] = {
    db_name: code for code, db_name in DEPARTMENT_CODE_TO_DB_NAME.items()
}


def department_code_to_db_name(code: DepartmentCode | str) -> str:
    """Convert an API department code into its database display name."""
    dept_code = validate_department_code(code)
    return DEPARTMENT_CODE_TO_DB_NAME[dept_code]


def db_name_to_department_code(value: Optional[str]) -> Optional[DepartmentCode]:
    """Convert a database department display name (or code) into an API department code."""
    if value is None:
        return None
    if isinstance(value, DepartmentCode):
        return value
    if isinstance(value, str):
        cleaned = value.strip()
        if cleaned in DB_NAME_TO_DEPARTMENT_CODE:
            return DB_NAME_TO_DEPARTMENT_CODE[cleaned]
        try:
            return DepartmentCode(cleaned)
        except ValueError:
            pass
    supported = ", ".join(code.value for code in DepartmentCode)
    raise ValueError(
        f"Unsupported department '{value}'. Supported department codes are: {supported}."
    )


def validate_department_code(value: object) -> DepartmentCode:
    """Validate that an API input matches one of the agreed department codes."""
    if isinstance(value, DepartmentCode):
        return value
    if isinstance(value, str):
        normalized = value.strip()
        try:
            return DepartmentCode(normalized)
        except ValueError:
            pass
    supported = ", ".join(code.value for code in DepartmentCode)
    raise ValueError(
        f"Unsupported department code '{value}'. Supported values are: {supported}."
    )



class TicketCreateRequest(StrictSchema):
    """Incoming payload for POST /api/tickets."""

    conversation_id: Optional[int] = Field(
        default=None,
        gt=0,
        description="Optional positive integer identifier of the associated conversation.",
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

    @field_validator("conversation_id", mode="before")
    @classmethod
    def validate_conversation_id(cls, value: object) -> object:
        if value is None:
            return None
        return validate_integer_input(value, "Conversation ID")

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
    """Ticket representation returned by ticket endpoints aligned with the database contract."""

    ticket_id: int = Field(
        ...,
        gt=0,
        description="Positive integer identifier of the ticket.",
    )
    conversation_id: int = Field(
        ...,
        gt=0,
        description="Associated conversation positive integer identifier.",
    )
    category: str = Field(..., description="Canonical or fallback service category of the ticket.")
    description: str = Field(..., description="Issue description.")
    preferred_language: Language = Field(..., description="Preferred language (en, kn, or hi).")
    status: TicketStatus = Field(..., description="Current lifecycle status of the ticket.")
    assigned_department: Optional[DepartmentCode] = Field(
        default=None,
        description="Stable department code assigned to handle the ticket.",
    )
    escalation_reason: Optional[str] = Field(
        default=None,
        description="Reason the ticket was escalated, if applicable.",
    )
    created_at: str = Field(..., description="Creation timestamp from the database.")
    updated_at: str = Field(..., description="Last update timestamp from the database.")

    @field_validator("ticket_id", mode="before")
    @classmethod
    def validate_ticket_id(cls, value: object) -> object:
        return validate_integer_input(value, "Ticket ID")

    @field_validator("conversation_id", mode="before")
    @classmethod
    def validate_conversation_id(cls, value: object) -> object:
        return validate_integer_input(value, "Conversation ID")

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

    @field_validator("assigned_department", mode="before")
    @classmethod
    def validate_assigned_department(cls, value: object) -> Optional[DepartmentCode]:
        if value is None:
            return None
        if isinstance(value, DepartmentCode):
            return value
        if isinstance(value, str):
            return db_name_to_department_code(value)
        supported = ", ".join(code.value for code in DepartmentCode)
        raise ValueError(
            f"Unsupported department '{value}'. Supported department codes are: {supported}."
        )

    @field_validator("escalation_reason")
    @classmethod
    def validate_escalation_reason(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        return validate_non_empty_text(value, "Escalation reason")

    @field_validator("created_at")
    @classmethod
    def validate_created_at(cls, value: str) -> str:
        return validate_non_empty_text(value, "Created at")

    @field_validator("updated_at")
    @classmethod
    def validate_updated_at(cls, value: str) -> str:
        return validate_non_empty_text(value, "Updated at")

    @classmethod
    def from_db_record(cls, record: Mapping[str, Any]) -> "TicketResponse":
        """Build a TicketResponse from a database/db.py ticket dictionary."""
        return cls(
            ticket_id=record["id"],
            conversation_id=record["conversation_id"],
            category=record["category"],
            description=record["description"],
            preferred_language=record["preferred_language"],
            status=record["status"],
            assigned_department=record.get("assigned_department"),
            escalation_reason=record.get("escalation_reason"),
            created_at=record["created_at"],
            updated_at=record["updated_at"],
        )


class TicketUpdateRequest(StrictSchema):
    """Incoming payload for PATCH /api/tickets/{ticket_id}."""

    status: Optional[TicketStatus] = Field(
        default=None,
        description="Updated lifecycle status (open, in_progress, escalated, resolved, closed).",
    )
    assigned_department: Optional[DepartmentCode] = Field(
        default=None,
        description="Updated stable department code.",
    )

    @field_validator("assigned_department", mode="before")
    @classmethod
    def validate_assigned_department_input(cls, value: object) -> Optional[DepartmentCode]:
        if value is None:
            return None
        return validate_department_code(value)

    @model_validator(mode="after")
    def validate_at_least_one_field(self) -> "TicketUpdateRequest":
        if self.status is None and self.assigned_department is None:
            raise ValueError(
                "At least one of 'status' or 'assigned_department' must be provided."
            )
        return self


class TicketListResponse(StrictSchema):
    """Paginated response payload for GET /api/tickets."""

    tickets: list[TicketResponse] = Field(
        default_factory=list,
        description="List of tickets on the current page.",
    )
    total: int = Field(
        ...,
        ge=0,
        description="Total number of matching tickets before pagination.",
    )
    page: int = Field(
        default=1,
        ge=1,
        description="1-based current page number.",
    )
    limit: int = Field(
        default=10,
        ge=1,
        le=100,
        description="Maximum number of tickets returned per page (1 to 100).",
    )

    @field_validator("total", mode="before")
    @classmethod
    def validate_total(cls, value: object) -> object:
        return validate_integer_input(value, "Total")

    @field_validator("page", mode="before")
    @classmethod
    def validate_page(cls, value: object) -> object:
        return validate_integer_input(value, "Page")

    @field_validator("limit", mode="before")
    @classmethod
    def validate_limit(cls, value: object) -> object:
        return validate_integer_input(value, "Limit")
