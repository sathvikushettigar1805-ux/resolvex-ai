import type { Message, Ticket, RequestRecord, User, TicketStatus, ResolutionEntry } from '../types';

const STORAGE_KEYS = {
  MESSAGES: 'resolvex_messages',
  TICKETS: 'resolvex_tickets',
  REQUESTS: 'resolvex_requests',
  USER: 'resolvex_user',
  DEMO_DATA_INITIALIZED: 'resolvex_demo_initialized',
} as const;

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function getFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) return defaultValue;
    const parsed = JSON.parse(item);
    return parsed;
  } catch {
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
}

function parseMessageDates(messages: Message[]): Message[] {
  return messages.map(msg => ({
    ...msg,
    timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date(),
  }));
}

function parseTicketDates(tickets: Ticket[]): Ticket[] {
  return tickets.map(ticket => ({
    ...ticket,
    createdAt: ticket.createdAt ? new Date(ticket.createdAt) : new Date(),
    updatedAt: ticket.updatedAt ? new Date(ticket.updatedAt) : new Date(),
    resolutionHistory: ticket.resolutionHistory.map(entry => ({
      ...entry,
      timestamp: entry.timestamp ? new Date(entry.timestamp) : new Date(),
    })),
  }));
}

function parseRequestDates(requests: RequestRecord[]): RequestRecord[] {
  return requests.map(req => ({
    ...req,
    timestamp: req.timestamp ? new Date(req.timestamp) : new Date(),
  }));
}

// Message storage
export function getMessages(): Message[] {
  const messages = getFromStorage<Message[]>(STORAGE_KEYS.MESSAGES, []);
  return parseMessageDates(messages);
}

export function saveMessages(messages: Message[]): void {
  saveToStorage(STORAGE_KEYS.MESSAGES, messages);
}

export function addMessage(message: Omit<Message, 'id' | 'timestamp'>): Message {
  const messages = getMessages();
  const newMessage: Message = {
    ...message,
    id: generateId('msg'),
    timestamp: new Date(),
  };
  saveMessages([...messages, newMessage]);
  return newMessage;
}

export function updateMessage(id: string, updates: Partial<Message>): Message | null {
  const messages = getMessages();
  const index = messages.findIndex(m => m.id === id);
  if (index === -1) return null;
  const updated = { ...messages[index], ...updates };
  messages[index] = updated;
  saveMessages(messages);
  return updated;
}

export function clearMessages(): void {
  saveMessages([]);
}

// Ticket storage
export function getTickets(): Ticket[] {
  const tickets = getFromStorage<Ticket[]>(STORAGE_KEYS.TICKETS, []);
  return parseTicketDates(tickets);
}

export function saveTickets(tickets: Ticket[]): void {
  saveToStorage(STORAGE_KEYS.TICKETS, tickets);
}

export function createTicket(ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt' | 'resolutionHistory'>): Ticket {
  const tickets = getTickets();
  const now = new Date();
  const newTicket: Ticket = {
    ...ticket,
    id: generateId('tkt'),
    createdAt: now,
    updatedAt: now,
    resolutionHistory: [{
      id: generateId('res'),
      ticketId: '',
      action: 'created',
      performedBy: ticket.userId,
      performedByRole: 'user',
      details: 'Ticket created from user request',
      timestamp: now,
    }],
  };
  newTicket.resolutionHistory[0].ticketId = newTicket.id;
  saveTickets([...tickets, newTicket]);
  return newTicket;
}

export function updateTicket(id: string, updates: Partial<Ticket>, resolutionEntry?: Omit<ResolutionEntry, 'id' | 'ticketId' | 'timestamp'>): Ticket | null {
  const tickets = getTickets();
  const index = tickets.findIndex(t => t.id === id);
  if (index === -1) return null;

  const now = new Date();
  const updatedTicket = { ...tickets[index], ...updates, updatedAt: now };

  if (resolutionEntry) {
    updatedTicket.resolutionHistory = [
      ...updatedTicket.resolutionHistory,
      { ...resolutionEntry, id: generateId('res'), ticketId: id, timestamp: now },
    ];
  }

  tickets[index] = updatedTicket;
  saveTickets(tickets);
  return updatedTicket;
}

export function getTicketById(id: string): Ticket | undefined {
  return getTickets().find(t => t.id === id);
}

export function getTicketsByUserId(userId: string): Ticket[] {
  return getTickets().filter(t => t.userId === userId);
}

export function getTicketsByStatus(status: TicketStatus): Ticket[] {
  return getTickets().filter(t => t.status === status);
}

// Request records storage
export function getRequests(): RequestRecord[] {
  const requests = getFromStorage<RequestRecord[]>(STORAGE_KEYS.REQUESTS, []);
  return parseRequestDates(requests);
}

export function saveRequests(requests: RequestRecord[]): void {
  saveToStorage(STORAGE_KEYS.REQUESTS, requests);
}

export function addRequest(request: Omit<RequestRecord, 'id' | 'timestamp'>): RequestRecord {
  const requests = getRequests();
  const newRequest: RequestRecord = {
    ...request,
    id: generateId('req'),
    timestamp: new Date(),
  };
  saveRequests([...requests, newRequest]);
  return newRequest;
}

export function updateRequest(id: string, updates: Partial<RequestRecord>): RequestRecord | null {
  const requests = getRequests();
  const index = requests.findIndex(r => r.id === id);
  if (index === -1) return null;
  const updated = { ...requests[index], ...updates };
  requests[index] = updated;
  saveRequests(requests);
  return updated;
}

// User storage
export function getCurrentUser(): User | null {
  return getFromStorage<User | null>(STORAGE_KEYS.USER, null);
}

export function setCurrentUser(user: User | null): void {
  if (user) {
    saveToStorage(STORAGE_KEYS.USER, user);
  } else {
    localStorage.removeItem(STORAGE_KEYS.USER);
  }
}

export function loginAsDemoUser(role: 'student' | 'admin'): User {
  const user: User = {
    id: role === 'admin' ? 'admin-001' : 'user-001',
    name: role === 'admin' ? 'Admin User' : 'Demo Student',
    email: role === 'admin' ? 'admin@admin.college.edu.in' : 'student@college.edu.in',
    role,
    preferredLanguage: 'en',
    verified: true,
  };
  setCurrentUser(user);
  return user;
}

export function logout(): void {
  setCurrentUser(null);
  clearMessages();
}

// Demo data initialization
const DEMO_TICKETS: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt' | 'resolutionHistory'>[] = [
  {
    userId: 'user-001',
    userName: 'Demo Student',
    originalRequest: 'I cannot access the student portal. It shows an error when I try to login.',
    aiSummary: 'Student unable to access portal due to login error',
    category: 'Technical Support',
    urgency: 'Medium',
    language: 'en',
    status: 'Open',
    assignedTo: undefined,
    adminNotes: undefined,
    adminResponse: undefined,
  },
  {
    userId: 'admin-001',
    userName: 'Admin User',
    originalRequest: 'Test admin ticket',
    aiSummary: 'Admin test ticket',
    category: 'Technical Support',
    urgency: 'Low',
    language: 'en',
    status: 'Resolved',
    assignedTo: 'Admin User',
    adminNotes: 'Test completed',
    adminResponse: 'Test resolved',
  },
  {
    userId: 'user-002',
    userName: 'Priya Sharma',
    originalRequest: 'I need a bonafide certificate for my internship application.',
    aiSummary: 'Student requesting bonafide certificate for internship',
    category: 'Academic Services',
    urgency: 'Low',
    language: 'en',
    status: 'Resolved',
    assignedTo: 'Admin User',
    adminNotes: 'Certificate issued on 2024-01-15',
    adminResponse: 'Your bonafide certificate has been issued. You can collect it from Room 101, Admin Block.',
  },
  {
    userId: 'user-003',
    userName: 'Rahul Kumar',
    originalRequest: 'There is an issue with my fee payment. The amount was deducted but not reflected in the portal.',
    aiSummary: 'Fee payment deducted but not showing in portal',
    category: 'Payment and Billing',
    urgency: 'High',
    language: 'en',
    status: 'In Progress',
    assignedTo: 'Admin User',
    adminNotes: 'Investigating with bank. Transaction ID: TXN123456',
    adminResponse: undefined,
  },
  {
    userId: 'user-004',
    userName: 'Anita Reddy',
    originalRequest: 'I want to report harassment by a senior student.',
    aiSummary: 'Student reporting harassment incident',
    category: 'Complaints',
    urgency: 'Critical',
    language: 'en',
    status: 'Escalated',
    assignedTo: 'Admin User',
    adminNotes: 'Forwarded to ICC. Immediate action required.',
    adminResponse: undefined,
  },
  {
    userId: 'user-005',
    userName: 'Arjun Patel',
    originalRequest: 'When is the next semester exam timetable releasing?',
    aiSummary: 'Student enquiring about exam timetable release date',
    category: 'Academic Services',
    urgency: 'Low',
    language: 'en',
    status: 'Resolved',
    assignedTo: 'Admin User',
    adminNotes: 'Timetable published on portal',
    adminResponse: 'The exam timetable has been published on the student portal. Please check the Examinations section.',
  },
];

const DEMO_REQUESTS: Omit<RequestRecord, 'id' | 'timestamp'>[] = [
  {
    userId: 'user-001',
    userName: 'Demo Student',
    message: 'I cannot access the student portal. It shows an error when I try to login.',
    detectedLanguage: 'en',
    category: 'Technical Support',
    urgency: 'Medium',
    confidence: 0.92,
    knowledgeUsed: true,
    knowledgeSource: 'Password Reset - Student Portal',
    escalated: false,
    ticketId: 'tkt-demo-1',
    status: 'Open',
  },
  {
    userId: 'user-002',
    userName: 'Priya Sharma',
    message: 'I need a bonafide certificate for my internship application.',
    detectedLanguage: 'en',
    category: 'Academic Services',
    urgency: 'Low',
    confidence: 0.95,
    knowledgeUsed: true,
    knowledgeSource: 'Bonafide Certificate Application Process',
    escalated: false,
    ticketId: 'tkt-demo-2',
    status: 'Resolved',
  },
  {
    userId: 'user-003',
    userName: 'Rahul Kumar',
    message: 'There is an issue with my fee payment. The amount was deducted but not reflected in the portal.',
    detectedLanguage: 'en',
    category: 'Payment and Billing',
    urgency: 'High',
    confidence: 0.88,
    knowledgeUsed: false,
    escalated: true,
    escalationReason: 'Payment discrepancy requires manual verification',
    ticketId: 'tkt-demo-3',
    status: 'In Progress',
  },
  {
    userId: 'user-004',
    userName: 'Anita Reddy',
    message: 'I want to report harassment by a senior student.',
    detectedLanguage: 'en',
    category: 'Complaints',
    urgency: 'Critical',
    confidence: 0.97,
    knowledgeUsed: false,
    escalated: true,
    escalationReason: 'Harassment complaint requires immediate human intervention',
    ticketId: 'tkt-demo-4',
    status: 'Escalated',
  },
  {
    userId: 'user-005',
    userName: 'Arjun Patel',
    message: 'When is the next semester exam timetable releasing?',
    detectedLanguage: 'en',
    category: 'Academic Services',
    urgency: 'Low',
    confidence: 0.9,
    knowledgeUsed: true,
    knowledgeSource: 'Examination Schedule and Timetable',
    escalated: false,
    ticketId: 'tkt-demo-5',
    status: 'Resolved',
  },
];

const DEMO_USERS = [
  {
    id: 'user-001',
    name: 'Demo Student',
    email: 'student@gmail.com',
    password: 'student123',
    role: 'student' as const,
    verified: true,
    preferredLanguage: 'en' as const,
  },
  {
    id: 'admin-001',
    name: 'Admin User',
    email: 'admin@admin.college.edu.in',
    password: 'admin123',
    role: 'admin' as const,
    verified: true,
    preferredLanguage: 'en' as const,
  },
];

export function initializeDemoData(): void {
  // Seed the demo login accounts so the advertised demo credentials work on a fresh browser.
  const usersKey = 'resolvex_users';
  const existingUsers = JSON.parse(localStorage.getItem(usersKey) || '[]');
  const seededUsers = [...existingUsers];
  for (const demoUser of DEMO_USERS) {
    if (!seededUsers.some((u: any) => u.email === demoUser.email && u.role === demoUser.role)) {
      seededUsers.push(demoUser);
    }
  }
  localStorage.setItem(usersKey, JSON.stringify(seededUsers));

  const initialized = localStorage.getItem(STORAGE_KEYS.DEMO_DATA_INITIALIZED);
  if (initialized) return;

  // Create demo tickets
  const tickets = DEMO_TICKETS.map(t => {
    const now = new Date();
    const createdAt = new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000);
    return {
      ...t,
      id: generateId('tkt-demo'),
      createdAt,
      updatedAt: createdAt,
      resolutionHistory: [{
        id: generateId('res-demo'),
        ticketId: '',
        action: 'created' as const,
        performedBy: t.userId,
        performedByRole: 'user' as const,
        details: 'Ticket created from user request',
        timestamp: createdAt,
      }],
    };
  });
  tickets.forEach(t => t.resolutionHistory[0].ticketId = t.id);
  saveTickets(tickets);

  // Create demo requests
  const requests = DEMO_REQUESTS.map(r => ({
    ...r,
    id: generateId('req-demo'),
    timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
  }));
  saveRequests(requests);

  localStorage.setItem(STORAGE_KEYS.DEMO_DATA_INITIALIZED, 'true');
}

export function clearAllData(): void {
  localStorage.removeItem(STORAGE_KEYS.MESSAGES);
  localStorage.removeItem(STORAGE_KEYS.TICKETS);
  localStorage.removeItem(STORAGE_KEYS.REQUESTS);
  localStorage.removeItem(STORAGE_KEYS.USER);
  localStorage.removeItem(STORAGE_KEYS.DEMO_DATA_INITIALIZED);
}