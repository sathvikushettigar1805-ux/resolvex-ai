export type Language = 'en' | 'kn' | 'hi' | 'ta' | 'te';

export const LANGUAGES: { code: Language; name: string; nativeName: string; flag: string }[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳' },
];

export type Category =
  | 'Technical Support'
  | 'Account and Login'
  | 'Payment and Billing'
  | 'General Enquiry'
  | 'Complaints'
  | 'Academic Services'
  | 'Other';

export const CATEGORIES: Category[] = [
  'Technical Support',
  'Account and Login',
  'Payment and Billing',
  'General Enquiry',
  'Complaints',
  'Academic Services',
  'Other',
];

export type Urgency = 'Low' | 'Medium' | 'High' | 'Critical';

export const URGENCIES: Urgency[] = ['Low', 'Medium', 'High', 'Critical'];

export type TicketStatus = 'Open' | 'In Progress' | 'Escalated' | 'Resolved';

export const TICKET_STATUSES: TicketStatus[] = ['Open', 'In Progress', 'Escalated', 'Resolved'];

export interface AIAnalysis {
  detectedLanguage: Language;
  category: Category;
  summary: string;
  urgency: Urgency;
  confidence: number;
  answerAvailable: boolean;
  knowledgeSource?: string;
  response: string;
  requiresHuman: boolean;
  escalationReason?: string;
}

export interface KnowledgeEntry {
  id: string;
  title: string;
  category: Category;
  content: string;
  tags: string[];
  language: Language;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  language?: Language;
  analysis?: AIAnalysis;
  isTyping?: boolean;
}

export interface Ticket {
  id: string;
  userId: string;
  userName: string;
  originalRequest: string;
  aiSummary: string;
  category: Category;
  urgency: Urgency;
  language: Language;
  status: TicketStatus;
  createdAt: Date;
  updatedAt: Date;
  assignedTo?: string;
  adminNotes?: string;
  adminResponse?: string;
  resolutionHistory: ResolutionEntry[];
}

export interface ResolutionEntry {
  id: string;
  ticketId: string;
  action: 'created' | 'assigned' | 'status_changed' | 'note_added' | 'responded' | 'resolved';
  performedBy: string;
  performedByRole: 'user' | 'admin' | 'system';
  details: string;
  timestamp: Date;
}

export interface RequestRecord {
  id: string;
  userId: string;
  userName: string;
  message: string;
  detectedLanguage: Language;
  category: Category;
  urgency: Urgency;
  confidence: number;
  knowledgeUsed: boolean;
  knowledgeSource?: string;
  escalated: boolean;
  escalationReason?: string;
  ticketId?: string;
  status: TicketStatus;
  timestamp: Date;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  preferredLanguage: Language;
  verified?: boolean;
}

export interface DashboardStats {
  totalRequests: number;
  openTickets: number;
  resolvedTickets: number;
  escalatedTickets: number;
}

export interface CategoryDistribution {
  category: Category;
  count: number;
}

export interface UrgencyDistribution {
  urgency: Urgency;
  count: number;
}