/**
 * Mock Data Store for ResolveX Frontend Development
 * Used temporarily until backend FastAPI endpoints are ready.
 * Structured to strictly mirror planned backend API responses.
 */

export const MOCK_TICKETS = [
  {
    id: "TICK-8021",
    summary: "Hostel WiFi disconnections in Block C",
    description: "Frequent WiFi disconnections occurring between 8 PM and 11 PM daily in rooms 301-315.",
    category: "IT Support",
    priority: "High",
    status: "In Progress",
    created_at: "2026-12-03T18:30:00Z",
    updated_at: "2026-12-04T09:15:00Z",
    assigned_to: "Network Admin Team",
    language: "English",
    channel: "Web Portal",
    user_name: "Rahul Sharma"
  },
  {
    id: "TICK-8022",
    summary: "Library fee waiver application inquiry",
    description: "Kannada inquiry regarding late fee submission deadlines for semester end.",
    category: "Academic",
    priority: "Medium",
    status: "Escalated",
    created_at: "2026-12-04T07:12:00Z",
    updated_at: "2026-12-04T08:00:00Z",
    assigned_to: "Dean Office",
    language: "Kannada",
    channel: "AI Assistant",
    user_name: "Kavya N."
  },
  {
    id: "TICK-8023",
    summary: "Mess menu dietary request",
    description: "Request for vegan meal options in Central Mess 2.",
    category: "Facilities",
    priority: "Low",
    status: "Open",
    created_at: "2026-12-04T08:45:00Z",
    updated_at: "2026-12-04T08:45:00Z",
    assigned_to: null,
    language: "Hindi",
    channel: "AI Assistant",
    user_name: "Amit Kumar"
  },
  {
    id: "TICK-8019",
    summary: "Transcript download issue on student portal",
    description: "Error 500 when attempting to download official 6th-semester marksheets.",
    category: "IT Support",
    priority: "High",
    status: "Resolved",
    created_at: "2026-12-02T11:00:00Z",
    updated_at: "2026-12-03T16:20:00Z",
    assigned_to: "DevOps Team",
    language: "English",
    channel: "Web Portal",
    user_name: "Priya S."
  }
]

export const MOCK_AUDIT_LOGS = [
  {
    id: "LOG-1001",
    timestamp: "2026-12-04T08:45:02Z",
    event_type: "request_received",
    channel: "AI Assistant",
    detected_language: "Hindi",
    category: "Facilities",
    summary: "User asked about vegan meal options in mess",
    kb_articles_consulted: ["KB-FAC-102", "KB-MESS-04"],
    ai_confidence: 0.92,
    outcome: "grounded_response_generated"
  },
  {
    id: "LOG-1002",
    timestamp: "2026-12-04T07:12:05Z",
    event_type: "escalation_triggered",
    channel: "AI Assistant",
    detected_language: "Kannada",
    category: "Academic",
    summary: "Policy inquiry required human officer verification",
    kb_articles_consulted: ["KB-ACA-99"],
    ai_confidence: 0.45,
    outcome: "ticket_created_and_escalated",
    ticket_id: "TICK-8022"
  }
]

export const MOCK_STATS = {
  totalTickets: 124,
  openTickets: 18,
  inProgressTickets: 32,
  escalatedTickets: 8,
  resolvedTickets: 66,
  avgResolutionTime: "2.4 hours",
  supportedLanguages: ["English", "Kannada", "Hindi", "Tamil", "Telugu"],
  kbArticlesCount: 342
}