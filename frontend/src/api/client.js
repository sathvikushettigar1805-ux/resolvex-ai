/**
 * ResolveX API client.
 *
 * Base URL resolution order:
 *   1. VITE_API_BASE_URL  (full URL, e.g. https://host/api)
 *   2. VITE_API_HOST      (Render blueprint: backend service host)
 *   3. http://localhost:8000/api for local development
 */

const API_HOST = import.meta.env.VITE_API_HOST
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (API_HOST ? `https://${API_HOST}/api` : 'http://localhost:8000/api')

const LANGUAGE_CODES = { English: 'en', Kannada: 'kn', Hindi: 'hi' }
const LANGUAGE_LABELS = { en: 'English', kn: 'Kannada', hi: 'Hindi' }

const STATUS_TO_API = {
  Open: 'open',
  'In Progress': 'in_progress',
  Escalated: 'escalated',
  Resolved: 'resolved',
  Closed: 'closed'
}
const STATUS_LABELS = {
  open: 'Open',
  in_progress: 'In Progress',
  escalated: 'Escalated',
  resolved: 'Resolved',
  closed: 'Closed'
}

// The UI uses friendly category names; the API uses canonical categories.
const CATEGORY_TO_API = {
  Examination: 'examination',
  Scholarship: 'scholarship',
  Attendance: 'attendance',
  Fees: 'fees',
  Hostel: 'hostel',
  Admission: 'admission',
  'College Contacts': 'college_contacts'
}

// The backend returns a positive integer conversation id; keep it for follow-up turns.
let conversationId = null

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  })

  if (!response.ok) {
    let detail = `Request failed with status ${response.status}`
    try {
      const body = await response.json()
      if (body && body.detail) detail = body.detail
    } catch {
      // Keep the generic status message for non-JSON error bodies.
    }
    throw new Error(detail)
  }

  return response.json()
}

function toTicket(ticket) {
  return {
    id: ticket.ticket_id,
    summary: ticket.description,
    description: ticket.description,
    category: ticket.category,
    status: STATUS_LABELS[ticket.status] || ticket.status,
    priority: ticket.status === 'escalated' ? 'High' : 'Medium',
    language: LANGUAGE_LABELS[ticket.preferred_language] || ticket.preferred_language,
    created_at: ticket.created_at,
    assigned_to: ticket.assigned_department || null,
    user_name: 'Student User'
  }
}

function toAuditLog(log) {
  // SQLite timestamps are UTC without a timezone marker; add one for correct parsing.
  const timestamp = String(log.timestamp).replace(' ', 'T') + 'Z'
  const references = log.source_references
  return {
    id: `LOG-${log.audit_id}`,
    timestamp,
    event_type: log.event_type,
    channel: 'AI Assistant',
    detected_language: '',
    category: '',
    summary: log.action_performed,
    kb_articles_consulted: Array.isArray(references)
      ? references
      : references
        ? [references]
        : [],
    ai_confidence: null,
    outcome: log.outcome,
    ticket_id: log.ticket_id,
    conversation_id: log.conversation_id,
    escalation_event: log.escalation_event
  }
}

export const api = {
  // Chat & AI Assistant
  async sendChatMessage({ message, language = 'English' }) {
    const payload = {
      message,
      language: LANGUAGE_CODES[language] || null
    }
    if (conversationId !== null) {
      payload.conversation_id = conversationId
    }

    const data = await request('/chat', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
    conversationId = data.conversation_id

    return {
      id: `msg-${Date.now()}`,
      sender: 'ai',
      text: data.reply,
      language: LANGUAGE_LABELS[data.language] || data.language,
      confidence: data.status === 'resolved' ? 0.9 : null,
      groundedSources: (data.sources || []).map((source) => source.title),
      escalated: data.status === 'escalated',
      ticketId: data.ticket_id,
      status: data.status,
      intent: data.intent
    }
  },

  // Ticket Management
  async getTickets(filters = {}) {
    const apiStatus = STATUS_TO_API[filters.status]
    const query = apiStatus ? `?status=${apiStatus}&limit=100` : '?limit=100'
    const data = await request(`/tickets${query}`)
    let tickets = (data.tickets || []).map(toTicket)

    const search = (filters.search || '').trim().toLowerCase()
    if (search) {
      tickets = tickets.filter((ticket) =>
        String(ticket.id).includes(search) ||
        ticket.summary.toLowerCase().includes(search) ||
        ticket.category.toLowerCase().includes(search)
      )
    }
    return tickets
  },

  async createTicket(ticketData) {
    const data = await request('/tickets', {
      method: 'POST',
      body: JSON.stringify({
        conversation_id: conversationId,
        category: CATEGORY_TO_API[ticketData.category] || 'college_contacts',
        description: ticketData.description || ticketData.summary,
        preferred_language: LANGUAGE_CODES[ticketData.language] || 'en'
      })
    })
    if (conversationId === null) {
      conversationId = data.conversation_id
    }
    return toTicket(data)
  },

  async updateTicketStatus(id, newStatus) {
    const data = await request(`/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: STATUS_TO_API[newStatus] || newStatus })
    })
    return toTicket(data)
  },

  // Stats
  async getDashboardStats() {
    const tickets = await this.getTickets()
    return {
      totalTickets: tickets.length,
      openTickets: tickets.filter((t) => t.status === 'Open' || t.status === 'In Progress').length,
      escalatedTickets: tickets.filter((t) => t.status === 'Escalated').length,
      resolvedTickets: tickets.filter((t) => t.status === 'Resolved').length,
      avgResolutionTime: '—'
    }
  },

  // Audit Logs
  async getAuditLogs() {
    const data = await request('/audit')
    return (Array.isArray(data) ? data : []).map(toAuditLog)
  }
}
