import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Badge,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Input,
  Textarea,
  Select,
  Avatar,
  StatCard,
  EmptyState,
  LoadingSpinner,
} from '../components/UI';
import {
  Users,
  TicketCheck,
  AlertTriangle,
  TrendingUp,
  Search,
  Eye,
  MessageSquare,
  LogOut,
  Menu,
  X,
  Download,
  RefreshCw,
  BarChart2,
  PieChart,
  CheckCircle,
  Building,
  ShieldAlert,
} from 'lucide-react';
import type { Ticket, TicketStatus, RequestRecord, Category, Urgency } from '../types';
import { getTickets, getRequests, updateTicket, getCurrentUser, loginAsDemoUser, logout, initializeDemoData } from '../services/storageService';
import { CATEGORIES, URGENCIES, TICKET_STATUSES } from '../types';

export function AdminDashboard() {
  const navigate = useNavigate();
  const [user] = useState(() => getCurrentUser() || loginAsDemoUser('admin'));
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [requests, setRequests] = useState<RequestRecord[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showTicketDetail, setShowTicketDetail] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'all'>('all');
  const [urgencyFilter, setUrgencyFilter] = useState<Urgency | 'all'>('all');
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'tickets' | 'requests' | 'analytics' | 'departments'>('tickets');

  useEffect(() => {
    initializeDemoData();
    loadData();
  }, []);

  const loadData = () => {
    setTickets(getTickets());
    setRequests(getRequests());
    setIsLoading(false);
  };

  const handleStatusChange = async (ticketId: string, newStatus: TicketStatus) => {
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    const updated = updateTicket(ticketId, { status: newStatus }, {
      action: 'status_changed',
      performedBy: user?.id || 'admin-001',
      performedByRole: 'admin',
      details: `Status changed from ${ticket.status} to ${newStatus}`,
    });

    if (updated) {
      setTickets(prev => prev.map(t => t.id === ticketId ? updated : t));
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket(updated);
      }
    }
  };

  const handleAssignTicket = async (ticketId: string, assignee: string) => {
    const updated = updateTicket(ticketId, { assignedTo: assignee }, {
      action: 'assigned',
      performedBy: user?.id || 'admin-001',
      performedByRole: 'admin',
      details: `Assigned to ${assignee}`,
    });

    if (updated) {
      setTickets(prev => prev.map(t => t.id === ticketId ? updated : t));
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket(updated);
      }
    }
  };

  const handleAddNote = async (ticketId: string, note: string) => {
    const updated = updateTicket(ticketId, { adminNotes: note }, {
      action: 'note_added',
      performedBy: user?.id || 'admin-001',
      performedByRole: 'admin',
      details: `Note added: ${note}`,
    });

    if (updated) {
      setTickets(prev => prev.map(t => t.id === ticketId ? updated : t));
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket(updated);
      }
    }
  };

  const handleRespond = async (ticketId: string, response: string) => {
    const updated = updateTicket(ticketId, { adminResponse: response, status: 'Resolved' }, {
      action: 'responded',
      performedBy: user?.id || 'admin-001',
      performedByRole: 'admin',
      details: `Responded and marked resolved: ${response}`,
    });

    if (updated) {
      setTickets(prev => prev.map(t => t.id === ticketId ? updated : t));
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket(updated);
      }
    }
  };

  const filteredTickets = useMemo(() => {
    return tickets.filter(ticket => {
      const matchesSearch = searchQuery === '' ||
        ticket.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.originalRequest.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.aiSummary.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = categoryFilter === 'all' || ticket.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
      const matchesUrgency = urgencyFilter === 'all' || ticket.urgency === urgencyFilter;

      return matchesSearch && matchesCategory && matchesStatus && matchesUrgency;
    });
  }, [tickets, searchQuery, categoryFilter, statusFilter, urgencyFilter]);

  const filteredRequests = useMemo(() => {
    return requests.filter(req => {
      const matchesSearch = searchQuery === '' ||
        req.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        req.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        req.message.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = categoryFilter === 'all' || req.category === categoryFilter;
      const matchesUrgency = urgencyFilter === 'all' || req.urgency === urgencyFilter;

      return matchesSearch && matchesCategory && matchesUrgency;
    });
  }, [requests, searchQuery, categoryFilter, urgencyFilter]);

  const stats = useMemo(() => {
    const totalRequests = requests.length;
    const openTickets = tickets.filter(t => t.status === 'Open').length;
    const inProgressTickets = tickets.filter(t => t.status === 'In Progress').length;
    const resolvedTickets = tickets.filter(t => t.status === 'Resolved').length;
    const escalatedTickets = tickets.filter(t => t.status === 'Escalated').length;

    return { totalRequests, openTickets, inProgressTickets, resolvedTickets, escalatedTickets };
  }, [tickets, requests]);

  const categoryDistribution = useMemo(() => {
    const dist: Record<Category, number> = {} as Record<Category, number>;
    CATEGORIES.forEach(c => dist[c] = 0);
    requests.forEach(r => { dist[r.category] = (dist[r.category] || 0) + 1; });
    return Object.entries(dist).map(([category, count]) => ({ category: category as Category, count }));
  }, [requests]);

  const urgencyDistribution = useMemo(() => {
    const dist: Record<Urgency, number> = {} as Record<Urgency, number>;
    URGENCIES.forEach(u => dist[u] = 0);
    requests.forEach(r => { dist[r.urgency] = (dist[r.urgency] || 0) + 1; });
    return Object.entries(dist).map(([urgency, count]) => ({ urgency: urgency as Urgency, count }));
  }, [requests]);


  const departmentMetrics = [
    { name: 'Computer Science & Engineering', tickets: 14, resolved: 12, avgTime: '1.4 hrs', head: 'Dr. Anand Kumar' },
    { name: 'Accounts & Tuition Office', tickets: 22, resolved: 18, avgTime: '3.1 hrs', head: 'Prof. Ramesh Rao' },
    { name: 'Hostel & Mess Administration', tickets: 9, resolved: 7, avgTime: '2.0 hrs', head: 'Col. Sharma (Retd.)' },
    { name: 'Examination & Evaluation Cell', tickets: 19, resolved: 16, avgTime: '1.8 hrs', head: 'Dr. V. Hegde' },
    { name: 'Central Library Services', tickets: 6, resolved: 6, avgTime: '0.5 hrs', head: 'Smt. Geetha Bhat' },
  ];

  const getUrgencyBadge = (urgency: Urgency) => {
    const variants: Record<Urgency, 'red' | 'amber' | 'blue' | 'green'> = {
      Critical: 'red',
      High: 'amber',
      Medium: 'blue',
      Low: 'green',
    };
    return <Badge variant={variants[urgency]}>{urgency}</Badge>;
  };

  const getStatusBadge = (status: TicketStatus) => {
    const variants: Record<TicketStatus, 'blue' | 'amber' | 'red' | 'green'> = {
      Open: 'blue',
      'In Progress': 'amber',
      Escalated: 'red',
      Resolved: 'green',
    };
    return <Badge variant={variants[status]}>{status}</Badge>;
  };

  const getCategoryBadge = (category: Category) => {
    return <Badge variant="blue" className="text-xs">{category}</Badge>;
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!user || user.role !== 'admin') {
    return null;
  }

  if (isLoading) {
    return (
      <Layout showHeader={false} showSidebar={true}>
        <div className="flex items-center justify-center h-screen">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout showHeader={false} showSidebar={true}>
      <div className="min-h-screen bg-slate-50">
        {/* Top Bar */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-18">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowMobileMenu(!showMobileMenu)}
                  className="lg:hidden p-2 rounded-xl hover:bg-slate-100"
                  aria-label="Toggle menu"
                >
                  {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                    <BarChart2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-slate-900 tracking-tight">ResolveX Command</h1>
                    <p className="text-xs text-blue-600 font-medium">Administrator Dashboard</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-bold text-emerald-700">FastAPI RAG Connected</span>
                </div>
                <Avatar name={user.name} size="sm" />
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                  <p className="text-xs text-slate-500">System Administrator</p>
                </div>
                <button
                  onClick={() => { logout(); navigate('/'); }}
                  className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-red-600 transition-colors"
                  aria-label="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Tab Navigation */}
          <div className="flex flex-wrap gap-2 mb-8 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm" role="tablist">
            {[
              { id: 'tickets', label: 'Support Tickets', icon: TicketCheck, count: tickets.length },
              { id: 'requests', label: 'AI Request Logs', icon: MessageSquare, count: requests.length },
              { id: 'departments', label: 'Department Analytics', icon: Building, count: departmentMetrics.length },
              { id: 'analytics', label: 'System Analytics', icon: BarChart2, count: null },
            ].map(tab => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  activeTab === tab.id
                    ? 'gradient-primary text-white shadow-lg shadow-blue-500/25'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                {tab.count !== null && (
                  <span className={`px-2 py-0.5 text-xs rounded-full font-mono ${
                    activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Stats Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <StatCard
              title="Total Requests"
              value={stats.totalRequests}
              icon={<Users className="w-6 h-6" />}
              change="+14.2% vs last week"
              trend="up"
            />
            <StatCard
              title="Open Tickets"
              value={stats.openTickets}
              icon={<AlertTriangle className="w-6 h-6" />}
              change={stats.openTickets > 10 ? 'High volume' : 'Normal'}
              trend={stats.openTickets > 10 ? 'up' : 'neutral'}
            />
            <StatCard
              title="In Progress"
              value={stats.inProgressTickets}
              icon={<TrendingUp className="w-6 h-6" />}
            />
            <StatCard
              title="Resolved"
              value={stats.resolvedTickets}
              icon={<TicketCheck className="w-6 h-6" />}
              change="+9.5% efficiency"
              trend="up"
            />
            <StatCard
              title="Escalated"
              value={stats.escalatedTickets}
              icon={<ShieldAlert className="w-6 h-6" />}
              change={stats.escalatedTickets > 0 ? 'Requires review' : 'All clear'}
              trend={stats.escalatedTickets > 0 ? 'up' : 'neutral'}
            />
          </div>

          {/* Filters (for tickets/requests) */}
          {(activeTab === 'tickets' || activeTab === 'requests') && (
            <Card variant="outlined" className="mb-8">
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                  <div className="relative flex-1 w-full max-w-md">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      placeholder="Search tickets, student name, content..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="flex flex-wrap gap-3 w-full lg:w-auto">
                    <Select
                      options={[{ value: 'all', label: 'All Categories' }, ...CATEGORIES.map(c => ({ value: c, label: c }))]}
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value as any)}
                      className="w-48"
                    />
                    {activeTab === 'tickets' && (
                      <Select
                        options={[{ value: 'all', label: 'All Status' }, ...TICKET_STATUSES.map(s => ({ value: s, label: s }))]}
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as any)}
                        className="w-40"
                      />
                    )}
                    <Select
                      options={[{ value: 'all', label: 'All Urgency' }, ...URGENCIES.map(u => ({ value: u, label: u }))]}
                      value={urgencyFilter}
                      onChange={(e) => setUrgencyFilter(e.target.value as any)}
                      className="w-40"
                    />
                    <Button variant="secondary" onClick={loadData} className="gap-2">
                      <RefreshCw className="w-4 h-4" />
                      Refresh
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tab 1: Support Tickets */}
          {activeTab === 'tickets' && (
            <Card>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Support Tickets Registry</h3>
                  <p className="text-xs text-slate-500">Manage, assign, and resolve student support requests.</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm" className="gap-2">
                    <Download className="w-4 h-4" />
                    Export CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {filteredTickets.length === 0 ? (
                  <EmptyState
                    icon={<TicketCheck className="w-8 h-8" />}
                    title="No tickets found"
                    description="Try adjusting your search filters or create a test ticket from student portal."
                  />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ticket ID</TableHead>
                        <TableHead>Student</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Urgency</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Assigned Staff</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTickets.map(ticket => (
                        <TableRow
                          key={ticket.id}
                          onClick={() => { setSelectedTicket(ticket); setShowTicketDetail(true); }}
                          className="cursor-pointer hover:bg-slate-50/80 transition-colors"
                        >
                          <TableCell className="font-mono font-bold text-blue-600">{ticket.id}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar name={ticket.userName} size="sm" />
                              <div>
                                <p className="font-semibold text-slate-900">{ticket.userName}</p>
                                <p className="text-xs text-slate-500">{ticket.userId}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{getCategoryBadge(ticket.category)}</TableCell>
                          <TableCell>{getUrgencyBadge(ticket.urgency)}</TableCell>
                          <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                          <TableCell>
                            {ticket.assignedTo ? (
                              <span className="text-sm font-medium text-slate-700">{ticket.assignedTo}</span>
                            ) : (
                              <span className="text-sm text-slate-400 italic">Unassigned</span>
                            )}
                          </TableCell>
                          <TableCell className="text-sm text-slate-500">{formatDate(ticket.createdAt)}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm" className="gap-1 text-blue-600 hover:text-blue-700">
                              <Eye className="w-4 h-4" />
                              Manage
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          )}

          {/* Tab 2: AI Request Logs */}
          {activeTab === 'requests' && (
            <Card>
              <CardHeader>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">AI Request & RAG Audit Logs</h3>
                  <p className="text-xs text-slate-500">Every incoming student message, confidence score, and knowledge base match.</p>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {filteredRequests.length === 0 ? (
                  <EmptyState
                    icon={<MessageSquare className="w-8 h-8" />}
                    title="No request logs"
                    description="No interaction logs found matching your filters."
                  />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Request ID</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Message Content</TableHead>
                        <TableHead>Language</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Urgency</TableHead>
                        <TableHead>Confidence</TableHead>
                        <TableHead>RAG Match</TableHead>
                        <TableHead>Time</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRequests.map(req => (
                        <TableRow key={req.id}>
                          <TableCell className="font-mono text-xs font-bold text-blue-600">{req.id.slice(0, 10)}...</TableCell>
                          <TableCell className="font-semibold">{req.userName}</TableCell>
                          <TableCell className="max-w-xs truncate text-slate-600 font-medium">{req.message}</TableCell>
                          <TableCell>
                            <span className="px-2 py-1 rounded bg-slate-100 font-bold text-xs uppercase">{req.detectedLanguage}</span>
                          </TableCell>
                          <TableCell>{getCategoryBadge(req.category)}</TableCell>
                          <TableCell>{getUrgencyBadge(req.urgency)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-blue-600 rounded-full"
                                  style={{ width: `${Math.round(req.confidence * 100)}%` }}
                                />
                              </div>
                              <span className="text-xs font-mono font-bold text-slate-700">{Math.round(req.confidence * 100)}%</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            {req.knowledgeUsed ? (
                              <Badge variant="teal" className="gap-1">
                                <CheckCircle className="w-3 h-3" /> Grounded
                              </Badge>
                            ) : (
                              <Badge variant="amber">AI Fallback</Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-xs text-slate-500">{formatDate(req.timestamp)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          )}

          {/* Tab 3: Department Analytics */}
          {activeTab === 'departments' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {departmentMetrics.map((dept, index) => (
                  <Card key={index} variant="elevated">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="p-3 rounded-2xl bg-blue-50 text-blue-600">
                          <Building className="w-6 h-6" />
                        </div>
                        <Badge variant="blue">{dept.tickets} Active Cases</Badge>
                      </div>
                      <h4 className="text-lg font-bold text-slate-900 mt-3">{dept.name}</h4>
                      <p className="text-xs text-slate-500">Department Head: <span className="font-semibold text-slate-700">{dept.head}</span></p>
                    </CardHeader>
                    <CardContent className="pt-2">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-500 font-medium">Resolution Rate</span>
                          <span className="font-bold text-slate-950 font-mono">
                            {Math.round((dept.resolved / dept.tickets) * 100)}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${(dept.resolved / dept.tickets) * 100}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                          <span className="text-slate-500">Avg. Resolution Time:</span>
                          <span className="font-bold text-blue-600 font-mono">{dept.avgTime}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Tab 4: System Analytics */}
          {activeTab === 'analytics' && (
            <div className="space-y-8">
              <div className="grid lg:grid-cols-2 gap-8">
                <Card>
                  <CardHeader>
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <PieChart className="w-5 h-5 text-blue-600" />
                      Category Distribution
                    </h3>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {categoryDistribution.map(({ category, count }) => (
                        <div key={category} className="space-y-1.5">
                          <div className="flex items-center justify-between text-sm font-medium">
                            <span className="text-slate-700">{category}</span>
                            <span className="font-mono font-bold text-slate-900">{count} requests</span>
                          </div>
                          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full"
                              style={{ width: `${stats.totalRequests > 0 ? (count / stats.totalRequests) * 100 : 0}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-cyan-600" />
                      Urgency Analysis
                    </h3>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {urgencyDistribution.map(({ urgency, count }) => {
                        const colors: Record<Urgency, string> = {
                          Critical: 'bg-red-500',
                          High: 'bg-amber-500',
                          Medium: 'bg-blue-500',
                          Low: 'bg-emerald-500',
                        };
                        return (
                          <div key={urgency} className="space-y-1.5">
                            <div className="flex items-center justify-between text-sm font-medium">
                              <span className="text-slate-700">{urgency} Priority</span>
                              <span className="font-mono font-bold text-slate-900">{count} cases</span>
                            </div>
                            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${colors[urgency]}`}
                                style={{ width: `${stats.totalRequests > 0 ? (count / stats.totalRequests) * 100 : 0}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>

        {/* Ticket Detail Modal */}
        {showTicketDetail && selectedTicket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setShowTicketDetail(false)}>
            <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-slide-up flex flex-col" onClick={e => e.stopPropagation()}>
              <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50/80 sticky top-0 z-10 backdrop-blur-md">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-xl font-extrabold text-slate-900">Ticket Management</h3>
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200">
                      {selectedTicket.id}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">Created on {formatDate(selectedTicket.createdAt)}</p>
                </div>
                <button onClick={() => setShowTicketDetail(false)} className="p-2 rounded-xl hover:bg-slate-200 text-slate-500 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-8 space-y-8">
                {/* User Card */}
                <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-4">
                    <Avatar name={selectedTicket.userName} size="lg" />
                    <div>
                      <p className="font-bold text-slate-900">{selectedTicket.userName}</p>
                      <p className="text-xs text-slate-500">Student ID: {selectedTicket.userId}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(selectedTicket.status)}
                    {getUrgencyBadge(selectedTicket.urgency)}
                  </div>
                </div>

                {/* Request Content */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Original Student Request</h4>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 font-medium">
                    {selectedTicket.originalRequest}
                  </div>
                </div>

                {/* AI Summary */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">AI Intelligent Summary</h4>
                  <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 text-blue-900 font-medium">
                    {selectedTicket.aiSummary}
                  </div>
                </div>

                {/* Status & Assignment controls */}
                <div className="grid md:grid-cols-2 gap-6 p-6 rounded-2xl bg-slate-50 border border-slate-200">
                  <Select
                    label="Update Status"
                    options={TICKET_STATUSES.map(s => ({ value: s, label: s }))}
                    value={selectedTicket.status}
                    onChange={(e) => handleStatusChange(selectedTicket.id, e.target.value as TicketStatus)}
                  />
                  <Select
                    label="Assign Support Staff"
                    options={[
                      { value: '', label: 'Unassigned' },
                      { value: 'Admin User', label: 'Admin User (Head)' },
                      { value: 'Support Agent 1', label: 'Support Agent 1 (Tech)' },
                      { value: 'Support Agent 2', label: 'Support Agent 2 (Accounts)' },
                    ]}
                    value={selectedTicket.assignedTo || ''}
                    onChange={(e) => handleAssignTicket(selectedTicket.id, e.target.value)}
                  />
                </div>

                {/* Response & Notes */}
                <div className="space-y-6">
                  <Input
                    label="Internal Admin Notes"
                    placeholder="Add private staff notes..."
                    value={selectedTicket.adminNotes || ''}
                    onChange={(e) => handleAddNote(selectedTicket.id, e.target.value)}
                  />
                  <Textarea
                    label="Official Response to Student"
                    placeholder="Type official resolution notes sent back to student dashboard..."
                    rows={4}
                    value={selectedTicket.adminResponse || ''}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleRespond(selectedTicket.id, e.target.value)}
                  />
                </div>

                {/* Audit Trail */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Resolution Audit History</h4>
                  <div className="space-y-3">
                    {selectedTicket.resolutionHistory.slice().reverse().map((entry) => (
                      <div key={entry.id} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                        <div className="w-2 h-2 rounded-full bg-blue-600 mt-1.5" />
                        <div className="flex-1">
                          <p className="font-bold text-slate-900 capitalize">{entry.action.replace('_', ' ')}</p>
                          <p className="text-slate-600 mt-0.5">{entry.details}</p>
                          <p className="text-[10px] text-slate-400 mt-1">By {entry.performedBy} ({entry.performedByRole}) • {formatDate(entry.timestamp)}</p>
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