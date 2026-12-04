"""FastAPI route for retrieving ResolveX audit events."""

from pathlib import Path
import sys
from typing import Annotated, Optional

from fastapi import APIRouter, Depends, Query
from pydantic import BeforeValidator

PROJECT_ROOT = Path(__file__).resolve().parents[3]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from app.routers.tickets import get_db_path
from app.schemas import AuditLogResponse
from app.schemas.chat import validate_integer_input
from database.db import get_audit_logs

router = APIRouter(prefix="/api/audit", tags=["Audit"])


def parse_positive_int_query(value: object) -> object:
    """Reject float-formatted strings, booleans, and non-digit strings in query IDs."""
    if value is None:
        return None
    if isinstance(value, str):
        cleaned = value.strip()
        if not cleaned.isdigit():
            raise ValueError("Query ID must be a positive integer.")
        return int(cleaned)
    return validate_integer_input(value, "Query ID")


StrictPositiveQueryId = Annotated[int, BeforeValidator(parse_positive_int_query)]


@router.get("", response_model=list[AuditLogResponse])
def list_audit_logs_endpoint(
    conversation_id: Optional[StrictPositiveQueryId] = Query(
        default=None,
        gt=0,
        description="Optional positive integer conversation ID filter.",
    ),
    ticket_id: Optional[StrictPositiveQueryId] = Query(
        default=None,
        gt=0,
        description="Optional positive integer ticket ID filter.",
    ),
    db_path: Path = Depends(get_db_path),
) -> list[AuditLogResponse]:
    """Return audit events, optionally filtered by conversation_id and/or ticket_id."""
    rows = get_audit_logs(
        conversation_id=conversation_id,
        ticket_id=ticket_id,
        db_path=db_path,
    )
    return [AuditLogResponse.from_db_record(row) for row in rows]
