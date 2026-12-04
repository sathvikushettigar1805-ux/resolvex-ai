"""SQLite helpers for ResolveX conversations, FAQs, tickets, and audit events."""

import json
import re
import sqlite3
from contextlib import closing
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Union

if __package__:
    from .models import ChatResolutionStatus, Language, TicketStatus
else:
    from models import ChatResolutionStatus, Language, TicketStatus


DATABASE_DIR = Path(__file__).resolve().parent
DEFAULT_DB_PATH = DATABASE_DIR / "resolvex.db"
SCHEMA_PATH = DATABASE_DIR / "schema.sql"
FAQ_PATH = DATABASE_DIR / "knowledge_base" / "faqs.json"

_DEFAULT_DEPARTMENTS = (
    ("Examination Cell", "examinations@example.edu", ("examination",)),
    ("Scholarship Office", "scholarships@example.edu", ("scholarship",)),
    ("Attendance Office", "attendance@example.edu", ("attendance",)),
    ("Accounts Office", "accounts@example.edu", ("fees",)),
    ("Hostel Office", "hostel@example.edu", ("hostel",)),
    ("Admissions Office", "admissions@example.edu", ("admission",)),
    ("College Service Desk", "servicedesk@example.edu", ("college_contacts",)),
)

_CATEGORY_ALIASES = {
    "exam": "examination",
    "exams": "examination",
    "examination": "examination",
    "scholarships": "scholarship",
    "attendance": "attendance",
    "fee": "fees",
    "fees": "fees",
    "admissions": "admission",
    "college contact": "college_contacts",
    "college contacts": "college_contacts",
    "contact": "college_contacts",
    "contacts": "college_contacts",
}
_KNOWN_TICKET_CATEGORIES = {
    "examination",
    "scholarship",
    "attendance",
    "fees",
    "hostel",
    "admission",
    "college_contacts",
}
_DEPARTMENT_CODES = {
    "college_service_desk": "College Service Desk",
}
_ALLOWED_LANGUAGES = {item.value for item in Language}
_ALLOWED_TICKET_STATUSES = {item.value for item in TicketStatus}
_ALLOWED_CHAT_STATUSES = {item.value for item in ChatResolutionStatus}

SourceReferences = Optional[Union[str, Sequence[Any], Dict[str, Any]]]


def _connect(db_path: Union[str, Path] = DEFAULT_DB_PATH) -> sqlite3.Connection:
    """Open a row-friendly connection and enforce SQLite foreign keys."""
    connection = sqlite3.connect(str(db_path))
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def _as_dict(row: Optional[sqlite3.Row]) -> Optional[Dict[str, Any]]:
    return dict(row) if row is not None else None


def _required_dict(row: Optional[sqlite3.Row]) -> Dict[str, Any]:
    if row is None:
        raise RuntimeError("The inserted database record could not be retrieved")
    return dict(row)


def _validate_choice(value: Optional[str], allowed: set, name: str) -> None:
    if value is not None and value not in allowed:
        raise ValueError("{} must be one of: {}".format(name, ", ".join(sorted(allowed))))


def _serialize_references(value: SourceReferences) -> Optional[str]:
    if value is None:
        return None
    if isinstance(value, str):
        return value
    return json.dumps(value, ensure_ascii=False)


def _canonical_category(category: str) -> str:
    normalized = " ".join(category.strip().casefold().replace("_", " ").split())
    return _CATEGORY_ALIASES.get(normalized, normalized.replace(" ", "_"))


def init_db(db_path: Union[str, Path] = DEFAULT_DB_PATH) -> None:
    """Create the schema and seed demonstration departments, safely on repeat runs."""
    schema = SCHEMA_PATH.read_text(encoding="utf-8")
    with closing(_connect(db_path)) as connection, connection:
        connection.executescript(schema)
        connection.executemany(
            """
            INSERT OR IGNORE INTO departments (name, contact_email, categories_handled)
            VALUES (?, ?, ?)
            """,
            [
                (name, email, json.dumps(categories))
                for name, email, categories in _DEFAULT_DEPARTMENTS
            ],
        )


def create_conversation(
    preferred_language: str = "en",
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> Dict[str, Any]:
    """Create a conversation and return its database record."""
    _validate_choice(preferred_language, _ALLOWED_LANGUAGES, "preferred_language")
    with closing(_connect(db_path)) as connection, connection:
        cursor = connection.execute(
            "INSERT INTO conversations (preferred_language) VALUES (?)",
            (preferred_language,),
        )
        row = connection.execute(
            "SELECT * FROM conversations WHERE id = ?", (cursor.lastrowid,)
        ).fetchone()
    return _required_dict(row)


def add_message(
    conversation_id: int,
    sender: str,
    content: str,
    language: str = "en",
    intent: Optional[str] = None,
    status: Optional[str] = None,
    sources_json: SourceReferences = None,
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> Dict[str, Any]:
    """Append a message; sources may be JSON-compatible data or an existing JSON string."""
    if not sender.strip():
        raise ValueError("sender must not be empty")
    _validate_choice(language, _ALLOWED_LANGUAGES, "language")
    _validate_choice(status, _ALLOWED_CHAT_STATUSES, "status")
    encoded_sources = _serialize_references(sources_json)
    with closing(_connect(db_path)) as connection, connection:
        cursor = connection.execute(
            """
            INSERT INTO messages
                (conversation_id, sender, content, language, intent, status, sources_json)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (conversation_id, sender, content, language, intent, status, encoded_sources),
        )
        row = connection.execute(
            "SELECT * FROM messages WHERE id = ?", (cursor.lastrowid,)
        ).fetchone()
    return _required_dict(row)


def get_conversation_history(
    conversation_id: int,
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> List[Dict[str, Any]]:
    """Return a conversation's messages in insertion order."""
    with closing(_connect(db_path)) as connection, connection:
        rows = connection.execute(
            "SELECT * FROM messages WHERE conversation_id = ? ORDER BY id",
            (conversation_id,),
        ).fetchall()
    return [dict(row) for row in rows]


def search_knowledge_base(
    query: str,
    category: Optional[str] = None,
    language: str = "en",
    faq_path: Union[str, Path] = FAQ_PATH,
) -> List[Dict[str, Any]]:
    """Return verified FAQ matches, with answer text localized and citation fields intact."""
    _validate_choice(language, _ALLOWED_LANGUAGES, "language")
    query_terms = re.findall(r"\w+", query.casefold(), flags=re.UNICODE)
    if not query_terms:
        return []

    faqs = json.loads(Path(faq_path).read_text(encoding="utf-8"))
    requested_category = _canonical_category(category) if category else None
    matches = []
    for faq in faqs:
        if not faq.get("verified"):
            continue
        if requested_category and _canonical_category(faq.get("category", "")) != requested_category:
            continue

        translations = faq.get("translations", {})
        localized = translations.get(language, {})
        searchable_parts = [
            faq.get("title", ""),
            faq.get("question", ""),
            faq.get("answer", ""),
            faq.get("category", ""),
            faq.get("reference", ""),
            " ".join(str(item) for item in faq.get("keywords", [])),
        ]
        for translation in translations.values():
            searchable_parts.extend(
                (translation.get("title", ""), translation.get("question", ""), translation.get("answer", ""))
            )
        searchable_text = " ".join(searchable_parts).casefold()
        score = sum(1 for term in query_terms if term in searchable_text)
        if score:
            result = dict(faq)
            result["title"] = localized.get("title", faq["title"])
            result["question"] = localized.get("question", faq["question"])
            result["answer"] = localized.get("answer", faq["answer"])
            result["matched_language"] = language
            matches.append((score, result))

    matches.sort(key=lambda item: (-item[0], item[1]["id"]))
    return [faq for _, faq in matches]


def _department_for_category(
    category: str,
    connection: sqlite3.Connection,
) -> Optional[str]:
    canonical = _canonical_category(category)
    for row in connection.execute("SELECT name, categories_handled FROM departments"):
        categories = json.loads(row["categories_handled"])
        if canonical in {_canonical_category(item) for item in categories}:
            return row["name"]
    return None


def _validate_department(
    department: str,
    connection: sqlite3.Connection,
) -> str:
    department = _DEPARTMENT_CODES.get(department.strip().casefold(), department)
    row = connection.execute(
        "SELECT 1 FROM departments WHERE name = ?", (department,)
    ).fetchone()
    if row is None:
        raise ValueError("Unknown department: {}".format(department))
    return department


def create_ticket(
    conversation_id: int,
    category: str,
    description: str,
    preferred_language: str = "en",
    status: str = "open",
    assigned_department: Optional[str] = None,
    escalation_reason: Optional[str] = None,
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> Dict[str, Any]:
    """Create a ticket, routing unknown categories to the College Service Desk."""
    normalized_category = _canonical_category(category)
    if normalized_category not in _KNOWN_TICKET_CATEGORIES:
        normalized_category = "general"
    _validate_choice(preferred_language, _ALLOWED_LANGUAGES, "preferred_language")
    _validate_choice(status, _ALLOWED_TICKET_STATUSES, "status")
    with closing(_connect(db_path)) as connection, connection:
        department = (
            assigned_department
            if assigned_department is not None
            else _department_for_category(normalized_category, connection)
        )
        if department is None:
            department = "college_service_desk"
        department = _validate_department(department, connection)
        cursor = connection.execute(
            """
            INSERT INTO tickets
                (conversation_id, category, description, preferred_language, status,
                 assigned_department, escalation_reason)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                conversation_id,
                normalized_category,
                description,
                preferred_language,
                status,
                department,
                escalation_reason,
            ),
        )
        row = connection.execute(
            "SELECT * FROM tickets WHERE id = ?", (cursor.lastrowid,)
        ).fetchone()
    return _required_dict(row)


def get_tickets(
    status: Optional[str] = None,
    page: int = 1,
    limit: int = 10,
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> Dict[str, Any]:
    """Return one page of tickets and the total matching the optional status."""
    if page < 1:
        raise ValueError("page must be at least 1")
    if limit < 1 or limit > 100:
        raise ValueError("limit must be between 1 and 100")
    _validate_choice(status, _ALLOWED_TICKET_STATUSES, "status")
    offset = (page - 1) * limit
    with closing(_connect(db_path)) as connection, connection:
        if status is None:
            total = connection.execute(
                "SELECT COUNT(*) FROM tickets"
            ).fetchone()[0]
            rows = connection.execute(
                "SELECT * FROM tickets ORDER BY id ASC LIMIT ? OFFSET ?",
                (limit, offset),
            ).fetchall()
        else:
            total = connection.execute(
                "SELECT COUNT(*) FROM tickets WHERE status = ?", (status,)
            ).fetchone()[0]
            rows = connection.execute(
                """
                SELECT * FROM tickets
                WHERE status = ?
                ORDER BY id ASC
                LIMIT ? OFFSET ?
                """,
                (status, limit, offset),
            ).fetchall()
    return {"tickets": [dict(row) for row in rows], "total": total}


def get_ticket_by_id(
    ticket_id: int,
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> Optional[Dict[str, Any]]:
    """Return one ticket, or None if its identifier does not exist."""
    with closing(_connect(db_path)) as connection, connection:
        row = connection.execute(
            "SELECT * FROM tickets WHERE id = ?", (ticket_id,)
        ).fetchone()
    return _as_dict(row)


def update_ticket(
    ticket_id: int,
    status: Optional[str] = None,
    assigned_department: Optional[str] = None,
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> Dict[str, Any]:
    """Update a ticket's status and/or department, refreshing updated_at."""
    _validate_choice(status, _ALLOWED_TICKET_STATUSES, "status")
    with closing(_connect(db_path)) as connection, connection:
        existing = connection.execute(
            "SELECT * FROM tickets WHERE id = ?", (ticket_id,)
        ).fetchone()
        if existing is None:
            raise LookupError("Ticket {} does not exist".format(ticket_id))
        if assigned_department is not None:
            assigned_department = _validate_department(assigned_department, connection)
        new_status = status if status is not None else existing["status"]
        new_department = (
            assigned_department
            if assigned_department is not None
            else existing["assigned_department"]
        )
        connection.execute(
            """
            UPDATE tickets
            SET status = ?, assigned_department = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            """,
            (new_status, new_department, ticket_id),
        )
        row = connection.execute(
            "SELECT * FROM tickets WHERE id = ?", (ticket_id,)
        ).fetchone()
    return _required_dict(row)


def log_audit_event(
    event_type: str,
    action_performed: str,
    conversation_id: Optional[int] = None,
    ticket_id: Optional[int] = None,
    source_references: SourceReferences = None,
    escalation_event: bool = False,
    outcome: Optional[str] = None,
    timestamp: Optional[str] = None,
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> Dict[str, Any]:
    """Record an auditable action and return the inserted event."""
    if not event_type.strip() or not action_performed.strip():
        raise ValueError("event_type and action_performed must not be empty")
    columns = [
        "conversation_id",
        "ticket_id",
        "event_type",
        "action_performed",
        "source_references",
        "escalation_event",
        "outcome",
    ]
    values: List[Any] = [
        conversation_id,
        ticket_id,
        event_type,
        action_performed,
        _serialize_references(source_references),
        int(escalation_event),
        outcome,
    ]
    if timestamp is not None:
        columns.insert(0, "timestamp")
        values.insert(0, timestamp)

    placeholders = ", ".join("?" for _ in columns)
    with closing(_connect(db_path)) as connection, connection:
        cursor = connection.execute(
            "INSERT INTO audit_logs ({}) VALUES ({})".format(
                ", ".join(columns), placeholders
            ),
            values,
        )
        row = connection.execute(
            "SELECT * FROM audit_logs WHERE id = ?", (cursor.lastrowid,)
        ).fetchone()
    return _required_dict(row)


def get_audit_logs(
    conversation_id: Optional[int] = None,
    ticket_id: Optional[int] = None,
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> List[Dict[str, Any]]:
    """Return audit events filtered by either or both related record identifiers."""
    clauses = []
    values = []
    if conversation_id is not None:
        clauses.append("conversation_id = ?")
        values.append(conversation_id)
    if ticket_id is not None:
        clauses.append("ticket_id = ?")
        values.append(ticket_id)
    where = " WHERE " + " AND ".join(clauses) if clauses else ""
    with closing(_connect(db_path)) as connection, connection:
        rows = connection.execute(
            "SELECT * FROM audit_logs{} ORDER BY id".format(where), values
        ).fetchall()
    return [dict(row) for row in rows]
