# ResolveX Database Module

This document describes the SQLite schema and the Python API exposed by
`database/db.py` for the FastAPI backend (Member 2) and AI Agent (Member 3).
It is based on the current database module, models, schema, and FAQ file.

## Initialize the database

The default database file is `database/resolvex.db`, relative to the location
of `database/db.py`. From the repository root, initialize the schema and seed
the default departments with:

```bash
python3 -c "from database.db import init_db; init_db()"
```

Initialization is safe to repeat: tables and indexes use `IF NOT EXISTS`, and
seeded departments use `INSERT OR IGNORE`. To initialize a different SQLite
file, pass its path:

```python
from database.db import init_db

init_db("database/test-resolvex.db")
```

The local database file is ignored by Git. No database server or third-party
Python package is required.

## Tables

All IDs are SQLite `INTEGER PRIMARY KEY AUTOINCREMENT` values. Timestamps are
UTC-like SQLite `CURRENT_TIMESTAMP` text values unless a timestamp is passed
explicitly to `log_audit_event`.

### `conversations`

Stores one service interaction and its preferred language.

| Column | Type | Constraints / default |
| --- | --- | --- |
| `id` | INTEGER | Primary key, auto-increment |
| `preferred_language` | TEXT | Required; defaults to `en`; allowed: `en`, `kn`, `hi` |
| `created_at` | TEXT | Required; defaults to `CURRENT_TIMESTAMP` |
| `updated_at` | TEXT | Required; defaults to `CURRENT_TIMESTAMP` |

### `messages`

Stores user, assistant, or other conversation messages. `sources_json` contains
optional serialized grounding references.

| Column | Type | Constraints / default |
| --- | --- | --- |
| `id` | INTEGER | Primary key, auto-increment |
| `conversation_id` | INTEGER | Required; references `conversations.id`, deletes cascade |
| `sender` | TEXT | Required |
| `content` | TEXT | Required |
| `language` | TEXT | Required; defaults to `en`; allowed: `en`, `kn`, `hi` |
| `intent` | TEXT | Nullable |
| `status` | TEXT | Nullable; if set, allowed chat statuses: `resolved`, `needs_information`, `escalated`, `unresolved` |
| `sources_json` | TEXT | Nullable; JSON text or a caller-provided string |
| `created_at` | TEXT | Required; defaults to `CURRENT_TIMESTAMP` |

### `tickets`

Tracks a service request and the department responsible for it.

| Column | Type | Constraints / default |
| --- | --- | --- |
| `id` | INTEGER | Primary key, auto-increment |
| `conversation_id` | INTEGER | Required; references `conversations.id`, deletes cascade |
| `category` | TEXT | Required; stored in normalized form |
| `description` | TEXT | Required |
| `preferred_language` | TEXT | Required; defaults to `en`; allowed: `en`, `kn`, `hi` |
| `status` | TEXT | Required; defaults to `open`; allowed: `open`, `in_progress`, `escalated`, `resolved`, `closed` |
| `assigned_department` | TEXT | Nullable; department name |
| `escalation_reason` | TEXT | Nullable |
| `created_at` | TEXT | Required; defaults to `CURRENT_TIMESTAMP` |
| `updated_at` | TEXT | Required; defaults to `CURRENT_TIMESTAMP`; refreshed by `update_ticket` |

### `departments`

Contains routing destinations. `categories_handled` is JSON text representing
an array of canonical category names.

| Column | Type | Constraints / default |
| --- | --- | --- |
| `id` | INTEGER | Primary key, auto-increment |
| `name` | TEXT | Required; unique |
| `contact_email` | TEXT | Required |
| `categories_handled` | TEXT | Required; defaults to `[]` |

`init_db()` seeds Examination Cell, Scholarship Office, Attendance Office,
Accounts Office, Hostel Office, Admissions Office, and College Service Desk.
Their `example.edu` addresses are demonstration placeholders, not actual
college contact details. The College Service Desk handles `college_contacts`;
`college_service_desk` is also accepted as a department code and resolves to
that same database department record.

### `audit_logs`

Records actions and source references for traceability. If a conversation or
ticket is deleted, the corresponding audit foreign key is set to `NULL` so the
audit record remains.

| Column | Type | Constraints / default |
| --- | --- | --- |
| `id` | INTEGER | Primary key, auto-increment |
| `timestamp` | TEXT | Required; defaults to `CURRENT_TIMESTAMP` |
| `conversation_id` | INTEGER | Nullable; references `conversations.id`, deletes set null |
| `ticket_id` | INTEGER | Nullable; references `tickets.id`, deletes set null |
| `event_type` | TEXT | Required |
| `action_performed` | TEXT | Required |
| `source_references` | TEXT | Nullable; JSON text or caller-provided string |
| `escalation_event` | INTEGER | Required; defaults to `0`; allowed: `0` or `1` |
| `outcome` | TEXT | Nullable |

Indexes are created for message history, ticket status/date, and audit-log
conversation/ticket lookups.

## Shared status and language values

The Python enums in `database/models.py` mirror the SQLite checks and helper
validation:

- **Languages:** `en` (English), `kn` (Kannada), `hi` (Hindi).
- **Ticket statuses:** `open`, `in_progress`, `escalated`, `resolved`, `closed`.
- **Chat resolution statuses:** `resolved`, `needs_information`, `escalated`, `unresolved`.

`add_message` permits a null `status`; if provided, it must be a chat resolution
status. Tickets must always have a ticket status.

## Python API

Import functions from `database.db`. Database helpers that open SQLite accept
an optional `db_path` argument defaulting to `database/resolvex.db`; it is
omitted in examples to use that default. `search_knowledge_base` instead has
an optional `faq_path` argument defaulting to `database/knowledge_base/faqs.json`.
Functions return plain dictionaries converted from `sqlite3.Row`, or lists of
those dictionaries. Optional database columns have Python value `None` when
unset. Insert/update functions raise database or validation errors rather than
returning success-shaped fallbacks.

### Shared source-reference type

The `SourceReferences` alias used in signatures is:

```python
Optional[Union[str, Sequence[Any], Dict[str, Any]]]
```

When a sequence or dictionary is supplied, it is serialized to JSON text for
storage. A string is stored as supplied.

### Initialize and manage conversations

```python
init_db(db_path: Union[str, Path] = DEFAULT_DB_PATH) -> None
```

Creates the schema and seeds departments. It returns `None`.

```python
create_conversation(
    preferred_language: str = "en",
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> Dict[str, Any]
```

Returns a conversation dictionary with `id`, `preferred_language`, `created_at`,
and `updated_at`. Invalid languages raise `ValueError`.

```python
add_message(
    conversation_id: int,
    sender: str,
    content: str,
    language: str = "en",
    intent: Optional[str] = None,
    status: Optional[str] = None,
    sources_json: SourceReferences = None,
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> Dict[str, Any]
```

Returns the inserted message dictionary with `id`, `conversation_id`, `sender`,
`content`, `language`, `intent`, `status`, `sources_json`, and `created_at`.
`sender` cannot be blank; language and status values are validated.

```python
get_conversation_history(
    conversation_id: int,
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> List[Dict[str, Any]]
```

Returns message dictionaries ordered by message ID. Returns an empty list when
there are no messages for that conversation.

Backend example:

```python
from database.db import add_message, create_conversation, get_conversation_history

conversation = create_conversation(preferred_language="kn")
add_message(
    conversation_id=conversation["id"],
    sender="user",
    content="ನನ್ನ ಹಾಲ್ ಟಿಕೆಟ್ ಎಲ್ಲಿ?",
    language="kn",
    intent="examination",
)
history = get_conversation_history(conversation["id"])
```

### Search the knowledge base

```python
search_knowledge_base(
    query: str,
    category: Optional[str] = None,
    language: str = "en",
    faq_path: Union[str, Path] = FAQ_PATH,
) -> List[Dict[str, Any]]
```

Returns verified FAQ dictionaries whose searchable text matches at least one
query token. Results are ordered by descending match score and then FAQ ID.
Each result retains the source record fields (`id`, `category`, `title`,
`question`, `answer`, `keywords`, `language`, `source`, `reference`,
`verified`, and `translations`) and adds `matched_language`. The returned
`title`, `question`, and `answer` are replaced by their requested-language
translations when available. No query terms (for example, an empty query)
returns an empty list. Invalid language values raise `ValueError`.

Category filtering accepts the FAQ category names and these normalized
aliases: `exam`/`exams` → `examination`, `scholarships` → `scholarship`,
`fee` → `fees`, `admissions` → `admission`, and `contact`/`contacts`/`college
contact(s)` → `college_contacts`.

The FAQ JSON currently contains 16 verified demonstration entries across
`examination`, `scholarship`, `attendance`, `fees`, `hostel`, `admission`, and
`college_contacts`. Each entry includes a stable `reference` and `source` for
grounded citation, plus English (`en`), Kannada (`kn`), and Hindi (`hi`)
translations.

AI-agent example:

```python
from database.db import search_knowledge_base

matches = search_knowledge_base(
    query="ಹಾಲ್ ಟಿಕೆಟ್",
    category="examination",
    language="kn",
)
for faq in matches:
    print(faq["title"], faq["answer"], faq["reference"], faq["source"])
```

### Create, list, retrieve, and update tickets

```python
create_ticket(
    conversation_id: int,
    category: str,
    description: str,
    preferred_language: str = "en",
    status: str = "open",
    assigned_department: Optional[str] = None,
    escalation_reason: Optional[str] = None,
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> Dict[str, Any]
```

Returns the inserted ticket dictionary with all `tickets` columns. If
`assigned_department` is omitted, the category is routed by matching the
seeded department's `categories_handled`. The known domain categories are
`examination`, `scholarship`, `attendance`, `fees`, `hostel`, `admission`, and
`college_contacts`. Recognized aliases are normalized to their canonical
domain category. An empty category, `unknown`, or any other unrecognized
category is stored as `general` and routes by default to the College Service
Desk. The `college_contacts` category remains distinct and also routes to the
College Service Desk. Pass `assigned_department="college_service_desk"` to
route explicitly to that department; the saved `assigned_department` value is
the database name `"College Service Desk"`. Invalid language or status values,
or an unknown explicit department, raise `ValueError`.

```python
get_tickets(
    status: Optional[str] = None,
    page: int = 1,
    limit: int = 10,
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> Dict[str, Any]
```

Returns a dictionary with exactly two keys: `"tickets"` is the current page's
list of ticket dictionaries, ordered by ascending ID, and `"total"` is the
number of all matching tickets before pagination. `status` is an optional
allowed ticket status and applies to both the rows and total count. `page` is
1-based and must be at least `1`; `limit` must be between `1` and `100`.
Invalid page or limit values raise `ValueError`. The row offset is
`(page - 1) * limit`.

```python
page_result = get_tickets(status="open", page=1, limit=10)
tickets = page_result["tickets"]
total_matching_tickets = page_result["total"]
```

```python
get_ticket_by_id(
    ticket_id: int,
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> Optional[Dict[str, Any]]
```

Returns one ticket dictionary, or `None` if the ID does not exist.

```python
update_ticket(
    ticket_id: int,
    status: Optional[str] = None,
    assigned_department: Optional[str] = None,
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> Dict[str, Any]
```

Returns the updated ticket dictionary. Either or both of `status` and
`assigned_department` may be supplied; omitted values remain unchanged.
`updated_at` is refreshed even when neither is supplied. Invalid statuses or
unknown department names raise `ValueError`; an unknown ticket ID raises
`LookupError`.

Backend escalation example:

```python
from database.db import create_ticket, update_ticket

ticket = create_ticket(
    conversation_id=conversation_id,
    category="examination",
    description="Hall ticket details do not match.",
    preferred_language="en",
    status="escalated",
    escalation_reason="Needs staff identity verification.",
)
fallback_ticket = create_ticket(
    conversation_id=conversation_id,
    category="unknown",
    description="A request with an unrecognized category.",
)
# fallback_ticket["category"] == "general"
# fallback_ticket["assigned_department"] == "College Service Desk"
ticket = update_ticket(ticket["id"], status="in_progress")
ticket = update_ticket(
    ticket["id"],
    assigned_department="college_service_desk",
)
```

### Write and read audit events

```python
log_audit_event(
    event_type: str,
    action_performed: str,
    conversation_id: Optional[int] = None,
    ticket_id: Optional[int] = None,
    source_references: SourceReferences = None,
    escalation_event: bool = False,
    outcome: Optional[str] = None,
    timestamp: Optional[str] = None,
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> Dict[str, Any]
```

Returns the inserted audit dictionary with the `audit_logs` columns. A
provided `timestamp` is stored verbatim; otherwise SQLite supplies the
timestamp. Empty `event_type` or `action_performed` raises `ValueError`.
`escalation_event` is stored as integer `0` or `1`.

```python
get_audit_logs(
    conversation_id: Optional[int] = None,
    ticket_id: Optional[int] = None,
    db_path: Union[str, Path] = DEFAULT_DB_PATH,
) -> List[Dict[str, Any]]
```

Returns audit dictionaries ordered by ID. Either filter can be used; when both
are supplied, both conditions must match. With neither filter, all audit
events are returned.

```python
from database.db import get_audit_logs, log_audit_event

event = log_audit_event(
    event_type="ticket_escalated",
    action_performed="Routed the request to the Examination Cell.",
    conversation_id=conversation_id,
    ticket_id=ticket["id"],
    source_references=["examination_hall_ticket"],
    escalation_event=True,
    outcome="Awaiting staff review.",
)
ticket_events = get_audit_logs(ticket_id=ticket["id"])
```
