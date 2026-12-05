
"""FastAPI routes for creating, listing, retrieving, and updating tickets."""

from pathlib import Path
import sqlite3
import sys
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Path as ApiPath, Query, status

PROJECT_ROOT = Path(__file__).resolve().parents[3]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from app.schemas import (
    TicketCreateRequest,
    TicketListResponse,
    TicketResponse,
    TicketStatus,
    TicketUpdateRequest,
    department_code_to_db_name,
)

from database.db import (
    DEFAULT_DB_PATH,
    create_conversation,
    create_ticket,
    get_ticket_by_id,
    get_tickets,
    log_audit_event,
    update_ticket,
)

router = APIRouter(prefix="/api/tickets", tags=["Tickets"])


def get_db_path() -> Path:
    """Return the active SQLite database path (overridable in tests)."""
    return Path(DEFAULT_DB_PATH)


@router.post(
    "",
    response_model=TicketResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_ticket_endpoint(
    payload: TicketCreateRequest,
    db_path: Path = Depends(get_db_path),
) -> TicketResponse:
    """Create a support ticket and log a corresponding audit event."""

    try:
        # Reuse an existing conversation when its ID is provided.
        # Otherwise, create a new conversation for a manually submitted ticket.
        conversation_id = payload.conversation_id

        if conversation_id is None:
            conversation = create_conversation(
                preferred_language=payload.preferred_language.value,
                db_path=db_path,
            )
            conversation_id = conversation["id"]

        ticket = create_ticket(
            conversation_id=conversation_id,
            category=payload.category,
            description=payload.description,
            preferred_language=payload.preferred_language.value,
            db_path=db_path,
        )

    except sqlite3.IntegrityError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                f"Conversation {conversation_id} does not exist. "
                "Please provide a valid conversation ID."
            ),
        ) from exc

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    response = TicketResponse.from_db_record(ticket)

    dept_code = (
        response.assigned_department.value
        if response.assigned_department is not None
        else "unassigned"
    )

    log_audit_event(
        event_type="ticket_created",
        action_performed=(
            f"Created ticket {response.ticket_id} in category "
            f"'{response.category}' assigned to '{dept_code}'."
        ),
        conversation_id=response.conversation_id,
        ticket_id=response.ticket_id,
        escalation_event=(response.status == TicketStatus.ESCALATED),
        outcome=f"status={response.status.value}",
        db_path=db_path,
    )

    return response


@router.get("", response_model=TicketListResponse)
def list_tickets_endpoint(
    ticket_status: Optional[TicketStatus] = Query(
        default=None,
        alias="status",
        description="Optional ticket lifecycle status filter.",
    ),
    page: int = Query(
        default=1,
        ge=1,
        description="1-based page number.",
    ),
    limit: int = Query(
        default=10,
        ge=1,
        le=100,
        description="Maximum tickets per page (1 to 100).",
    ),
    db_path: Path = Depends(get_db_path),
) -> TicketListResponse:
    """Return a paginated list of tickets."""

    try:
        result = get_tickets(
            status=ticket_status.value if ticket_status is not None else None,
            page=page,
            limit=limit,
            db_path=db_path,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    tickets = [
        TicketResponse.from_db_record(row)
        for row in result["tickets"]
    ]

    return TicketListResponse(
        tickets=tickets,
        total=result["total"],
        page=page,
        limit=limit,
    )


@router.get("/{ticket_id}", response_model=TicketResponse)
def get_ticket_endpoint(
    ticket_id: int = ApiPath(
        ...,
        gt=0,
        description="Positive integer identifier of the ticket.",
    ),
    db_path: Path = Depends(get_db_path),
) -> TicketResponse:
    """Retrieve a single ticket by its ID."""

    ticket = get_ticket_by_id(ticket_id, db_path=db_path)

    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket {ticket_id} not found.",
        )

    return TicketResponse.from_db_record(ticket)


@router.patch("/{ticket_id}", response_model=TicketResponse)
def update_ticket_endpoint(
    payload: TicketUpdateRequest,
    ticket_id: int = ApiPath(
        ...,
        gt=0,
        description="Positive integer identifier of the ticket.",
    ),
    db_path: Path = Depends(get_db_path),
) -> TicketResponse:
    """Update a ticket's status or assigned department."""

    db_department = (
        department_code_to_db_name(payload.assigned_department)
        if payload.assigned_department is not None
        else None
    )

    try:
        updated = update_ticket(
            ticket_id=ticket_id,
            status=(
                payload.status.value
                if payload.status is not None
                else None
            ),
            assigned_department=db_department,
            db_path=db_path,
        )

    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    response = TicketResponse.from_db_record(updated)

    changed_parts = []

    if payload.status is not None:
        changed_parts.append(f"status={response.status.value}")

    if (
        payload.assigned_department is not None
        and response.assigned_department is not None
    ):
        changed_parts.append(
            f"assigned_department={response.assigned_department.value}"
        )

    changes_summary = ", ".join(changed_parts)

    log_audit_event(
        event_type="ticket_updated",
        action_performed=(
            f"Updated ticket {response.ticket_id} ({changes_summary})."
        ),
        conversation_id=response.conversation_id,
        ticket_id=response.ticket_id,
        escalation_event=(response.status == TicketStatus.ESCALATED),
        outcome=changes_summary,
        db_path=db_path,
    )

    return response
