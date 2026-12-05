import React, { useState, useEffect } from 'react'
import { api } from '../api/client'
import { Button } from '../components/ui/Button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Input } from '../components/ui/Input'
import {
  Ticket,
  Search,
  Filter,
  Plus,
  Clock,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  User,
  ExternalLink,
  RefreshCcw,
  Sparkles
} from 'lucide-react'

export function TicketPage() {
  const [tickets, setTickets] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)

  // New Ticket Form State
  const [newSummary, setNewSummary] = useState('')
  const [newCategory, setNewCategory] = useState('Examination')
  const [newPriority, setNewPriority] = useState('Medium')
  const [newDescription, setNewDescription] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchTickets = async () => {
    setIsLoading(true)
    try {
      const data = await api.getTickets({ status: filterStatus, search: searchQuery })
      setTickets(data)
    } catch (err) {
      console.error('Failed to load tickets', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchTickets()
  }, [filterStatus, searchQuery])

  const handleCreateTicket = async (e) => {
    e.preventDefault()
    if (!newSummary.trim() || !newDescription.trim()) return

    setIsSubmitting(true)
    try {
      await api.createTicket({
        summary: newSummary,
        description: newDescription,
        category: newCategory,
        priority: newPriority,
        status: 'Open',
        language: 'English'
      })
      setIsModalOpen(false)
      setNewSummary('')
      setNewDescription('')
      fetchTickets()
    } catch (err) {
      console.error('Failed to create ticket', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleStatusChange = async (ticketId, nextStatus) => {
    try {
      await api.updateTicketStatus(ticketId, nextStatus)
      fetchTickets()
    } catch (err) {
      console.error('Failed to update status', err)
    }
  }

  const getStatusBadge = (status) => {
    switch (status.toLowerCase()) {
      case 'open':
        return <Badge variant="primary" icon={Clock}>Open</Badge>
      case 'in progress':
        return <Badge variant="warning" icon={RefreshCcw}>In Progress</Badge>
      case 'escalated':
        return <Badge variant="danger" icon={AlertTriangle}>Escalated</Badge>
      case 'resolved':
        return <Badge variant="success" icon={CheckCircle2}>Resolved</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getPriorityBadge = (priority) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return <span className="text-accent-rose font-semibold text-caption">High Priority</span>
      case 'medium':
        return <span className="text-accent-amber font-medium text-caption">Medium Priority</span>
      default:
        return <span className="text-base-500 text-caption">Low Priority</span>
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-heading-xl font-bold text-base-900 dark:text-base-0">
            Requests & Tickets
          </h1>
          <p className="text-body-sm text-base-500 dark:text-base-400">
            Track active service requests, escalated tickets, and resolutions in real-time.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={Plus}
          onClick={() => setIsModalOpen(true)}
        >
          New Ticket Request
        </Button>
      </div>

      {/* Filters & Search Bar */}
      <Card padded={false} className="p-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search */}
          <div className="w-full md:w-96">
            <Input
              placeholder="Search by ticket ID, summary, category..."
              leftIcon={Search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
            {['All', 'Open', 'In Progress', 'Escalated', 'Resolved'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1.5 rounded-md text-body-sm font-medium whitespace-nowrap transition-colors ${
                  filterStatus === status
                    ? 'bg-accent-cyan text-base-0'
                    : 'bg-base-100 dark:bg-base-800 text-base-600 dark:text-base-400 hover:bg-base-200 dark:hover:bg-base-700'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Tickets List */}
      {isLoading ? (
        <div className="text-center py-16">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-accent-cyan border-t-transparent mb-3" />
          <p className="text-body-sm text-base-500">Loading tickets...</p>
        </div>
      ) : tickets.length === 0 ? (
        <Card className="text-center py-16">
          <Ticket className="w-12 h-12 text-base-400 mx-auto mb-3" />
          <h3 className="text-heading-md font-semibold mb-1">No tickets found</h3>
          <p className="text-body-sm text-base-500 mb-6">No service requests match your current filters.</p>
          <Button variant="outline" onClick={() => { setSearchQuery(''); setFilterStatus('All'); }}>
            Reset Filters
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <Card key={ticket.id} className="hover:border-accent-cyan/40 transition-colors">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-body-sm font-bold text-accent-cyan">
                    {ticket.id}
                  </span>
                  {getStatusBadge(ticket.status)}
                  <Badge variant="default" className="text-[10px]">{ticket.category}</Badge>
                </div>
                <div className="flex items-center gap-4 text-caption text-base-500">
                  <span>Created: {new Date(ticket.created_at).toLocaleDateString()}</span>
                  {getPriorityBadge(ticket.priority)}
                </div>
              </div>

              <h3 className="text-heading-md font-semibold text-base-900 dark:text-base-0 mb-2">
                {ticket.summary}
              </h3>
              <p className="text-body-sm text-base-600 dark:text-base-400 mb-4">
                {ticket.description}
              </p>

              <div className="flex flex-wrap items-center justify-between pt-4 border-t border-base-200 dark:border-base-700 gap-4">
                <div className="flex items-center gap-4 text-caption text-base-500">
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {ticket.user_name || 'Student User'}
                  </span>
                  <span>Language: <strong className="text-base-700 dark:text-base-300">{ticket.language || 'English'}</strong></span>
                  {ticket.assigned_to && (
                    <span>Assigned: <strong className="text-base-700 dark:text-base-300">{ticket.assigned_to}</strong></span>
                  )}
                </div>

                {/* Status action buttons */}
                <div className="flex items-center gap-2">
                  {ticket.status !== 'In Progress' && ticket.status !== 'Resolved' && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleStatusChange(ticket.id, 'In Progress')}
                    >
                      Mark In Progress
                    </Button>
                  )}
                  {ticket.status !== 'Resolved' && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleStatusChange(ticket.id, 'Resolved')}
                    >
                      Resolve
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* New Ticket Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-modal-backdrop bg-base-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-base-0 dark:bg-base-900 border border-base-200 dark:border-base-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl animate-scale-in">
            <h2 className="text-heading-lg font-bold mb-1">Create Service Ticket</h2>
            <p className="text-body-sm text-base-500 mb-6">
              Submit an issue directly to institutional support or staff queue.
            </p>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <Input
                label="Summary"
                placeholder="e.g., Projector not working in Lecture Hall 3"
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                required
              />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="input"
                  >
                    <option value="Examination">Examination</option>
                    <option value="Scholarship">Scholarship</option>
                    <option value="Attendance">Attendance</option>
                    <option value="Fees">Fees</option>
                    <option value="Hostel">Hostel</option>
                    <option value="Admission">Admission</option>
                    <option value="College Contacts">College Contacts</option>
                  </select>
                </div>
                <div>
                  <label className="label">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                    className="input"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label">Description</label>
                <textarea
                  rows={4}
                  placeholder="Provide detailed information regarding your request..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="input resize-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-base-200 dark:border-base-700">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isSubmitting}
                >
                  Submit Ticket
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}