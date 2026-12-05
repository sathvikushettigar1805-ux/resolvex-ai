import type { AIAnalysis, Language, Category, Urgency } from '../types';

/**
 * Base URL resolution order:
 *   1. VITE_API_BASE_URL  (full URL, e.g. https://host/api or /api behind a proxy)
 *   2. VITE_API_HOST      (Render blueprint: backend service host)
 *   3. /api               (local preview proxy)
 */
const API_HOST = import.meta.env.VITE_API_HOST;
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (API_HOST ? `https://${API_HOST}/api` : '/api');

// The backend keeps the conversation; remember it for follow-up turns.
let conversationId: number | null = null;

interface ChatResponse {
  conversation_id: number;
  reply: string;
  language: Language;
  intent: string;
  status: 'resolved' | 'needs_information' | 'escalated' | 'unresolved';
  sources: { title: string; reference: string }[];
  escalation_required: boolean;
  ticket_id: number | null;
}

function mapCategory(intent: string): Category {
  if (intent.includes('sensitive') || intent.includes('complaint')) return 'Complaints';
  if (intent.includes('fee') || intent.includes('payment')) return 'Payment and Billing';
  if (
    intent.includes('exam') ||
    intent.includes('attendance') ||
    intent.includes('scholarship') ||
    intent.includes('academic')
  ) {
    return 'Academic Services';
  }
  if (intent.includes('human')) return 'Other';
  return 'General Enquiry';
}

function mapUrgency(intent: string, status: ChatResponse['status']): Urgency {
  if (intent.includes('sensitive')) return 'Critical';
  if (status === 'escalated' || status === 'unresolved') return 'High';
  if (status === 'needs_information') return 'Medium';
  return 'Low';
}

export async function analyzeRequest(
  userMessage: string,
  _conversationHistory: string[] = [],
  preferredLanguage: Language = 'en'
): Promise<AIAnalysis> {
  const payload: Record<string, unknown> = {
    message: userMessage,
    language: preferredLanguage,
  };
  if (conversationId !== null) {
    payload.conversation_id = conversationId;
  }

  const response = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let detail = `Request failed with status ${response.status}`;
    try {
      const body = await response.json();
      if (body && body.detail) detail = String(body.detail);
    } catch {
      // Keep the status message for non-JSON error bodies.
    }
    throw new Error(detail);
  }

  const data = (await response.json()) as ChatResponse;
  conversationId = data.conversation_id;

  const answerAvailable = data.status === 'resolved';
  const sources = data.sources || [];

  return {
    detectedLanguage: data.language,
    category: mapCategory(data.intent),
    summary: userMessage.slice(0, 100),
    urgency: mapUrgency(data.intent, data.status),
    confidence: answerAvailable ? 0.9 : 0.4,
    answerAvailable,
    knowledgeSource: sources.length > 0 ? sources[0].title : undefined,
    response: data.reply,
    requiresHuman: data.escalation_required,
    escalationReason: data.escalation_required
      ? 'The assistant could not fully resolve this and escalated it to staff.'
      : undefined,
  };
}

export async function generateTicketSummary(
  _userMessage: string,
  analysis: AIAnalysis
): Promise<string> {
  return analysis.summary;
}
