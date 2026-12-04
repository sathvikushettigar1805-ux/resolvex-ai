-- Core conversation records and the student's selected language.
CREATE TABLE IF NOT EXISTS conversations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    preferred_language TEXT NOT NULL DEFAULT 'en'
        CHECK (preferred_language IN ('en', 'kn', 'hi')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Messages belong to a conversation; sources_json stores grounded citations.
CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id INTEGER NOT NULL,
    sender TEXT NOT NULL,
    content TEXT NOT NULL,
    language TEXT NOT NULL DEFAULT 'en'
        CHECK (language IN ('en', 'kn', 'hi')),
    intent TEXT,
    status TEXT
        CHECK (status IS NULL OR status IN (
            'resolved', 'needs_information', 'escalated', 'unresolved'
        )),
    sources_json TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
);

-- Assigned departments are stored by name to keep the REST payload readable.
CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id INTEGER NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    preferred_language TEXT NOT NULL DEFAULT 'en'
        CHECK (preferred_language IN ('en', 'kn', 'hi')),
    status TEXT NOT NULL DEFAULT 'open'
        CHECK (status IN ('open', 'in_progress', 'escalated', 'resolved', 'closed')),
    assigned_department TEXT,
    escalation_reason TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
);

-- categories_handled is a JSON array of canonical category names.
CREATE TABLE IF NOT EXISTS departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    contact_email TEXT NOT NULL,
    categories_handled TEXT NOT NULL DEFAULT '[]'
);

-- Audit events can remain even if their related conversation or ticket is removed.
CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    conversation_id INTEGER,
    ticket_id INTEGER,
    event_type TEXT NOT NULL,
    action_performed TEXT NOT NULL,
    source_references TEXT,
    escalation_event INTEGER NOT NULL DEFAULT 0
        CHECK (escalation_event IN (0, 1)),
    outcome TEXT,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE SET NULL,
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_created
    ON messages(conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_tickets_status_created
    ON tickets(status, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_conversation
    ON audit_logs(conversation_id, id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_ticket
    ON audit_logs(ticket_id, id);
