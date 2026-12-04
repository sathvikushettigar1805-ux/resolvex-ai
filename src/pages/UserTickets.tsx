import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Badge,
  Input,
  Select,
  Avatar,
  EmptyState,
  LoadingSpinner,
} from '../components/UI';
import {
  ArrowLeft,
  Ticket as TicketIcon,
  Search,
  Eye,
  RefreshCw,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import type { Ticket as TicketType, TicketStatus } from '../types';
import { getTickets, getCurrentUser, loginAsDemoUser, logout, initializeDemoData } from '../services/storageService';

export function UserTickets() {
  const navigate = useNavigate();
  const [user] = useState(() => getCurrentUser() || loginAsDemoUser('student'));
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<TicketType | null>(null);
  const [showTicketDetail, setShowTicketDetail] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'all'>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initializeDemoData();
    loadTickets();
  }, []);

  const loadTickets = () => {
    const userTickets = getTickets().filter(t => t.userId === user?.id);
    setTickets(userTickets);
    setIsLoading(false);
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = searchQuery === '' ||
      ticket.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.aiSummary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.originalRequest.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: TicketStatus) => {
    const variants: Record<TicketStatus, 'blue' | 'amber' | 'red' | 'green'> = {
      Open: 'blue',
      'In Progress': 'amber',
      Escalated: 'red',
      Resolved: 'green',
    };
    const icons: Record<TicketStatus, React.ReactNode> = {
      Open: <Clock className="w-3 h-3" />,
      'In Progress': <AlertTriangle className="w-3 h-3" />,
      Escalated: <XCircle className="w-3 h-3" />,
      Resolved: <CheckCircle className="w-3 h-3" />,
    };
    return (
      <Badge variant={variants[status]} className="gap-1">
        {icons[status]}
        {status}
      </Badge>
    );
  };

  const getUrgencyBadge = (urgency: string) => {
    const variants: Record<string, 'red' | 'amber' | 'blue' | 'green'> = {
      Critical: 'red',
      High: 'amber',
      Medium: 'blue',
      Low: 'green',
    };
    return <Badge variant={variants[urgency] || 'gray'}>{urgency}</Badge>;
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!user) {
    return null;
  }

  if (isLoading) {
    return (
      <Layout showHeader={false} showSidebar={false}>
        <div className="flex items-center justify-center h-screen">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout showHeader={false} showSidebar={false}>
      <div className="min-h-screen bg-gray-50">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => navigate('/user')}
                  className="p-2 rounded-lg hover:bg-gray-100 text-navy-500 transition-colors"
                  aria-label="Back to chat"
                >
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-700 to-teal-500 flex items-center justify-center">
                    <TicketIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-navy-900">My Tickets</h1>
                    <p className="text-xs text-navy-500">Track your support requests</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Avatar name={user.name} size="sm" />
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-navy-900">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
                <button
                  onClick={() => { logout(); navigate('/'); }}
                  className="p-2 rounded-lg hover:bg-gray-100 text-navy-500 transition-colors"
                  aria-label="Logout"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Filters */}
          <Card variant="outlined" className="mb-6">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search tickets..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex gap-3">
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'Open', label: 'Open' },
                      { value: 'In Progress', label: 'In Progress' },
                      { value: 'Escalated', label: 'Escalated' },
                      { value: 'Resolved', label: 'Resolved' },
                    ]}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="w-40"
                  />
                  <Button variant="ghost" onClick={loadTickets} className="whitespace-nowrap">
                    <RefreshCw className="w-4 h-4" />
                    Refresh
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Summary */}
          <div className="grid sm:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Total', count: tickets.length, icon: TicketIcon, color: 'teal' },
              { label: 'Open', count: tickets.filter(t => t.status === 'Open').length, icon: Clock, color: 'blue' },
              { label: 'In Progress', count: tickets.filter(t => t.status === 'In Progress').length, icon: AlertTriangle, color: 'amber' },
              { label: 'Resolved', count: tickets.filter(t => t.status === 'Resolved').length, icon: CheckCircle, color: 'green' },
            ].map((stat, i) => (
              <Card key={i} variant="elevated" className="text-center py-4">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
                  <span className="text-sm font-medium text-navy-600">{stat.label}</span>
                </div>
                <p className="text-2xl font-bold text-navy-900">{stat.count}</p>
              </Card>
            ))}
          </div>

          {/* Tickets List */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-navy-900">Your Tickets ({filteredTickets.length})</h3>
            </CardHeader>
            <CardContent className="p-0">
              {filteredTickets.length === 0 ? (
                <EmptyState
                  icon={<TicketIcon className="w-8 h-8" />}
                  title="No tickets found"
                  description={searchQuery || statusFilter !== 'all'
                    ? 'Try adjusting your filters or search query.'
                    : 'You haven\'t created any support tickets yet. Start a conversation with the AI assistant to get help or create a ticket.'}
                  action={<Button onClick={() => navigate('/user')}>Go to Chat</Button>}
                />
              ) : (
                <div className="divide-y divide-gray-200">
                  {filteredTickets.map(ticket => (
                    <div
                      key={ticket.id}
                      className="p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => { setSelectedTicket(ticket); setShowTicketDetail(true); }}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex items-start gap-4 flex-1">
                          <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center flex-shrink-0">
                            <TicketIcon className="w-6 h-6 text-teal-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 flex-wrap">
                              <p className="font-mono font-medium text-teal-700">{ticket.id}</p>
                              {getStatusBadge(ticket.status)}
                              {getUrgencyBadge(ticket.urgency)}
                            </div>
                            <p className="text-sm text-navy-600 mt-1 line-clamp-2">{ticket.aiSummary}</p>
                            <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                              <span className="flex items-center gap-1">
                                <MessageSquare className="w-3 h-3" />
                                {ticket.category}
                              </span>
                              <span>{formatDate(ticket.createdAt)}</span>
                              {ticket.assignedTo && (
                                <span className="flex items-center gap-1">
                                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                  </svg>
                                  {ticket.assignedTo}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 sm:ml-4">
                          <Eye className="w-5 h-5 text-gray-400" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="mt-6 flex gap-3">
            <Button variant="outline" onClick={() => navigate('/user')} className="flex-1">
              <MessageSquare className="w-4 h-4" />
              Back to Chat
            </Button>
            <Button variant="outline" onClick={loadTickets} className="flex-1">
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Ticket Detail Modal */}
        {showTicketDetail && selectedTicket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in" onClick={() => setShowTicketDetail(false)}>
            <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] animate-slide-up flex flex-col" onClick={e => e.stopPropagation()}>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 border-b">
                <div>
                  <h3 className="text-lg font-semibold text-navy-900">Ticket Details</h3>
                  <p className="text-sm text-gray-500 font-mono">{selectedTicket.id}</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {getStatusBadge(selectedTicket.status)}
                  {getUrgencyBadge(selectedTicket.urgency)}
                  <button onClick={() => setShowTicketDetail(false)} className="p-1 rounded hover:bg-gray-100">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </CardHeader>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Original Request */}
                <div>
                  <h4 className="font-medium text-navy-900 mb-2">Your Request</h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-navy-900 whitespace-pre-wrap">{selectedTicket.originalRequest}</p>
                  </div>
                </div>

                {/* AI Summary */}
                <div>
                  <h4 className="font-medium text-navy-900 mb-2">AI Summary</h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-navy-900">{selectedTicket.aiSummary}</p>
                  </div>
                </div>

                {/* Category & Urgency */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-500">Category</p>
                    <p className="font-medium text-navy-900 mt-1">{selectedTicket.category}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-500">Urgency</p>
                    <div className="mt-1">{getUrgencyBadge(selectedTicket.urgency)}</div>
                  </div>
                </div>

                {/* Admin Response */}
                {(selectedTicket.adminResponse || selectedTicket.adminNotes) && (
                  <div className="border-t border-gray-200 pt-6">
                    <h4 className="font-medium text-navy-900 mb-4">Support Team Response</h4>
                    {selectedTicket.adminResponse && (
                      <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 mb-4">
                        <div className="flex items-center gap-2 text-teal-800 mb-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h4M8 12l2 2-2 2M8 12l2-2-2-2M16 12h4m-4 0l2 2-2 2m-2-2l2-2-2-2" />
                          </svg>
                          <span className="font-medium">Response from Support</span>
                        </div>
                        <p className="text-teal-900 whitespace-pre-wrap">{selectedTicket.adminResponse}</p>
                      </div>
                    )}
                    {selectedTicket.adminNotes && (
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                        <div className="flex items-center gap-2 text-amber-800 mb-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <span className="font-medium">Internal Notes</span>
                        </div>
                        <p className="text-amber-900 text-sm">{selectedTicket.adminNotes}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Resolution History */}
                <div className="border-t border-gray-200 pt-6">
                  <h4 className="font-medium text-navy-900 mb-4">Status History</h4>
                  <div className="space-y-3">
                    {selectedTicket.resolutionHistory
                      .slice()
                      .reverse()
                      .map(entry => (
                        <div key={entry.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                          <div className="w-2 h-2 rounded-full mt-2 bg-teal-500 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-navy-900">
                              {entry.action.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">{entry.details}</p>
                            <p className="text-xs text-gray-400 mt-1">
                              By {entry.performedBy} ({entry.performedByRole}) • {formatDate(entry.timestamp)}
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}