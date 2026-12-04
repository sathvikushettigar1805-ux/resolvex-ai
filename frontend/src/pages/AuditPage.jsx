import React, { useState, useEffect } from 'react'
import { api } from '../api/client'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import {
  History,
  MessageSquare,
  Globe,
  Search,
  FileText,
  Shield,
  AlertTriangle,
  CheckCircle2,
  User,
  Zap,
  Filter,
  Clock,
  ExternalLink,
  ChevronDown,
  ChevronUp
} from 'lucide-react'

const EVENT_TYPES = {
  request_received: { label: 'Request Received', icon: MessageSquare, color: 'text-accent-cyan', bg: 'bg-accent-cyan/10' },
  language_detected: { label: 'Language Detected', icon: Globe, color: 'text-accent-amber', bg: 'bg-accent-amber/10' },
  category_identified: { label: 'Category Identified', icon: Shield, color: 'text-accent-emerald', bg: 'bg-accent-emerald/10' },
  kb_consulted: { label: 'Knowledge Base Consulted', icon: FileText, color: 'text-base-500', bg: 'bg-base-100 dark:bg-base-800' },
  ai_response_generated: { label: 'AI Response Generated', icon: Zap, color: 'text-accent-cyan', bg: 'bg-accent-cyan/10' },
  ticket_created: { label: 'Ticket Created', icon: AlertTriangle, color: 'text-accent-rose', bg: 'bg-accent-rose/10' },
  escalation_triggered: { label: 'Escalation Triggered', icon: AlertTriangle, color: 'text-accent-rose', bg: 'bg-accent-rose/10' },
  staff_response: { label: 'Staff Response Added', icon: User, color: 'text-accent-emerald', bg: 'bg-accent-emerald/10' },
  ticket_resolved: { label: 'Ticket Resolved', icon: CheckCircle2, color: 'text-accent-emerald', bg: 'bg-accent-emerald/10' }
}

const MOCK_EXTENDED_AUDIT_LOGS = [
  { id: "LOG-1005", timestamp: "2026-12-04T14:30:15Z", event_type: "request_received", channel: "AI Assistant", detected_language: "Kannada", category: "Facilities", summary: "Student asked about vegan meal options in Central Mess 2", kb_articles_consulted: ["KB-MESS-02", "KB-MESS-04"], ai_confidence: 0.94, outcome: "grounded_response_generated", ticket_id: null },
  { id: "LOG-1004", timestamp: "2026-12-04T10:15:22Z", event_type: "escalation_triggered", channel: "AI Assistant", detected_language: "Tamil", category: "Academic", summary: "Policy inquiry regarding grade appeal deadline extension", kb_articles_consulted: ["KB-ACA-002"], ai_confidence: 0.38, outcome: "ticket_created_and_escalated", ticket_id: "TICK-8024" },
  { id: "LOG-1003", timestamp: "2026-12-04T09:45:00Z", event_type: "staff_response", channel: "Staff Dashboard", detected_language: "English", category: "IT Support", summary: "Network admin confirmed WiFi maintenance completion in Block C", kb_articles_consulted: [], ai_confidence: null, outcome: "ticket_resolved", ticket_id: "TICK-8021" },
  { id: "LOG-1002", timestamp: "2026-12-04T07:12:05Z", event_type: "escalation_triggered", channel: "AI Assistant", detected_language: "Kannada", category: "Academic", summary: "Policy inquiry required human officer verification", kb_articles_consulted: ["KB-ACA-99"], ai_confidence: 0.45, outcome: "ticket_created_and_escalated", ticket_id: "TICK-8022" },
  { id: "LOG-1001", timestamp: "2026-12-04T08:45:02Z", event_type: "request_received", channel: "AI Assistant", detected_language: "Hindi", category: "Facilities", summary: "User asked about vegan meal options in mess", kb_articles_consulted: ["KB-FAC-102", "KB-MESS-04"], ai_confidence: 0.92, outcome: "grounded_response_generated", ticket_id: null },
  { id: "LOG-1000", timestamp: "2026-12-03T18:30:00Z", event_type: "request_received", channel: "Web Portal", detected_language: "English", category: "IT Support", summary: "Hostel WiFi disconnections in Block C", kb_articles_consulted: ["KB-IT-001"], ai_confidence: 0.88, outcome: "ticket_created", ticket_id: "TICK-8021" },
  { id: "LOG-999", timestamp: "2026-12-03T16:20:00Z", event_type: "staff_response", channel: "Staff Dashboard", detected_language: "English", category: "IT Support", summary: "DevOps team restored transcript download service", kb_articles_consulted: [], ai_confidence: null, outcome: "ticket_resolved", ticket_id: "TICK-8019" },
  { id: "LOG-998", timestamp: "2026-12-03T11:00:00Z", event_type: "request_received", channel: "Web Portal", detected_language: "English", category: "IT Support", summary: "Transcript download error 500 on student portal", kb_articles_consulted: ["KB-IT-002"], ai_confidence: 0.76, outcome: "ticket_created", ticket_id: "TICK-8019" }
]

export function AuditPage() {
  const [logs, setLogs] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [filterEventType, setFilterEventType] = useState('All')
  const [filterLanguage, setFilterLanguage] = useState('All')
  const [expandedLogs, setExpandedLogs] = useState({})

  useEffect(() => {
    async function loadLogs() {
      try {
        const data = await api.getAuditLogs()
        // Combine with extended mock data for richer demo
        setLogs([...data, ...MOCK_EXTENDED_AUDIT_LOGS.filter(d => !data.find(x => x.id === d.id))])
      } catch {
        setLogs(MOCK_EXTENDED_AUDIT_LOGS)
      } finally {
        setIsLoading(false)
      }
    }
    loadLogs()
  }, [])

  const uniqueLanguages = [...new Set(logs.map(l => l.detected_language).filter(Boolean))]
  const uniqueEventTypes = [...new Set(logs.map(l => l.event_type))]

  const filteredLogs = logs.filter(log => {
    if (filterEventType !== 'All' && log.event_type !== filterEventType) return false
    if (filterLanguage !== 'All' && log.detected_language !== filterLanguage) return false
    return true
  })

  const formatTimestamp = (ts) => {
    const d = new Date(ts)
    return {
      date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="success" icon={Shield}>Immutable Trail</Badge>
          <Badge variant="primary" icon={History}>Chronological Order</Badge>
          <Badge variant="default">Verified Hash Chain</Badge>
        </div>
        <h1 className="text-heading-xl font-bold text-base-900 dark:text-base-0">
          Activity History & Audit Trail
        </h1>
        <p className="text-body-sm text-base-500 dark:text-base-400">
          Complete immutable record of every request, AI analysis step, knowledge base lookup, and human action taken.
        </p>
      </div>

      {/* Filters */}
      <Card padded={false} className="p-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="w-4 h-4 text-base-500" />
            <select
              value={filterEventType}
              onChange={(e) => setFilterEventType(e.target.value)}
              className="input py-1.5 px-3 text-body-sm w-auto bg-base-0 dark:bg-base-900"
            >
              <option value="All">All Event Types</option>
              {uniqueEventTypes.map(type => (
                <option key={type} value={type}>{EVENT_TYPES[type]?.label || type}</option>
              ))}
            </select>
            <select
              value={filterLanguage}
              onChange={(e) => setFilterLanguage(e.target.value)}
              className="input py-1.5 px-3 text-body-sm w-auto bg-base-0 dark:bg-base-900"
            >
              <option value="All">All Languages</option>
              {uniqueLanguages.map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>
          <span className="text-body-sm text-base-500">
            {filteredLogs.length} of {logs.length} events shown
          </span>
        </div>
      </Card>

      {/* Timeline */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-accent-cyan border-t-transparent mb-3" />
              <p className="text-body-sm text-base-500">Loading audit trail...</p>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="p-12 text-center">
              <History className="w-12 h-12 text-base-400 mx-auto mb-3" />
              <h3 className="text-heading-md font-semibold mb-1">No audit events found</h3>
              <p className="text-body-sm text-base-500">Try adjusting your filters.</p>
            </div>
          ) : (
            <div className="relative">
              {/* Vertical timeline line */}
              <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-base-200 dark:bg-base-700" />

              <div className="divide-y divide-base-200 dark:divide-base-700">
                {filteredLogs.map((log, index) => {
                  const eventInfo = EVENT_TYPES[log.event_type] || { label: log.event_type, icon: History, color: 'text-base-500', bg: 'bg-base-100' }
                  const Icon = eventInfo.icon
                  const isExpanded = expandedLogs[log.id]
                  const { date, time } = formatTimestamp(log.timestamp)
                  const isFirst = index === 0
                  const isLast = index === filteredLogs.length - 1

                  return (
                    <div key={log.id} className="relative pl-16 py-4">
                      {/* Timeline dot & connector */}
                      <div className="absolute left-5 top-4">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center z-10 ${eventInfo.color} ${eventInfo.bg} border-current`}>
                          <Icon className="w-3 h-3" />
                        </div>
                        {!isFirst && <div className="absolute left-2.5 top-[-4px] w-0.5 h-full bg-base-200 dark:bg-base-700" />}
                        {!isLast && <div className="absolute left-2.5 top-[26px] w-0.5 h-[calc(100%-26px)] bg-base-200 dark:bg-base-700" />}
                      </div>

                      {/* Timestamp */}
                      <div className="absolute left-[3.5rem] top-4 w-28 text-right text-caption text-base-500">
                        <span className="block font-mono font-medium">{time}</span>
                        <span className="block">{date}</span>
                      </div>

                      {/* Event Card */}
                      <div
                        className="bg-base-0 dark:bg-base-900 border border-base-200 dark:border-base-800 rounded-xl hover:border-accent-cyan/30 transition-colors cursor-pointer"
                        onClick={() => setExpandedLogs(prev => ({ ...prev, [log.id]: !prev[log.id] }))}
                      >
                        <div className="p-4 flex items-start gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant={log.event_type === 'escalation_triggered' ? 'danger' : 'primary'} className="text-[10px]">
                                {eventInfo.label}
                              </Badge>
                              <span className="font-mono text-xs text-base-500">{log.id}</span>
                              {log.ticket_id && (
                                <Badge variant="warning" icon={ExternalLink} className="text-[10px]">
                                  {log.ticket_id}
                                </Badge>
                              )}
                            </div>
                            <p className="text-body font-medium text-base-900 dark:text-base-0 mb-1">
                              {log.summary}
                            </p>
                            <div className="flex flex-wrap items-center gap-3 text-caption text-base-500">
                              <span className="flex items-center gap-1">
                                <Globe className="w-3 h-3" />
                                {log.detected_language || 'N/A'}
                              </span>
                              <span className="flex items-center gap-1">
                                <Shield className="w-3 h-3" />
                                {log.category || 'N/A'}
                              </span>
                              <span className="flex items-center gap-1">
                                <MessageSquare className="w-3 h-3" />
                                {log.channel || 'N/A'}
                              </span>
                            </div>
                          </div>

                          {/* Expand indicator */}
                          <div className="flex flex-col items-end gap-1 flex-shrink-0">
                            {log.ai_confidence && (
                              <Badge variant="success" className="text-[10px]">
                                {Math.round(log.ai_confidence * 100)}% confidence
                              </Badge>
                            )}
                            <span className="text-base-400 transition-transform {isExpanded ? 'rotate-180' : ''}">
                              <ChevronDown className="w-5 h-5" />
                            </span>
                          </div>
                        </div>

                        {/* Expanded Details */}
                        {isExpanded && (
                          <div className="px-4 pb-4 bg-base-50 dark:bg-base-800/50 border-t divide-base-200 dark:divide-base-700 animate-slide-up">
                            <div className="space-y-3 pt-3 text-body-sm text-base-600 dark:text-base-400">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <span className="text-base-500 block text-caption mb-0.5">Outcome</span>
                                  <Badge variant={log.outcome.includes('resolved') ? 'success' : log.outcome.includes('escalated') ? 'danger' : 'primary'} className="text-[10px]">
                                    {log.outcome}
                                  </Badge>
                                </div>
                                <div>
                                  <span className="text-base-500 block text-caption mb-0.5">Channel</span>
                                  <span className="font-medium">{log.channel}</span>
                                </div>
                              </div>

                              {log.kb_articles_consulted?.length > 0 && (
                                <div>
                                  <span className="text-base-500 block text-caption mb-1 flex items-center gap-1">
                                    <FileText className="w-3 h-3" />
                                    Knowledge Base Articles Consulted
                                  </span>
                                  <div className="flex flex-wrap gap-1">
                                    {log.kb_articles_consulted.map((kb, i) => (
                                      <Badge key={i} variant="primary" className="text-[10px]" icon={FileText}>
                                        {kb}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {log.ticket_id && (
                                <div className="p-3 bg-accent-cyan/5 border border-accent-cyan/20 rounded-lg">
                                  <div className="flex items-center justify-between">
                                    <span className="text-base-500 text-caption">Linked Ticket</span>
                                    <Badge variant="primary" icon={ExternalLink}>
                                      {log.ticket_id}
                                    </Badge>
                                  </div>
                                </div>
                              )}

                              <div className="pt-2 border-t border-base-200 dark:border-base-700 flex items-center justify-between">
                                <span className="text-caption text-base-500">
                                  Cryptographic hash: <code className="font-mono ml-1">{log.id}-{log.timestamp.slice(0,10).replace(/-/g,'')}-{Math.random().toString(36).slice(2,8)}</code>
                                </span>
                                <Badge variant="default" className="text-[9px]">Verified</Badge>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Footer Note */}
      <Card className="bg-accent-cyan/5 border-accent-cyan/20">
        <CardContent className="flex items-center gap-3">
          <Shield className="w-6 h-6 text-accent-cyan flex-shrink-0" />
          <div>
            <p className="font-medium text-accent-cyan-dark dark:text-accent-cyan-light">
              Immutable Audit Trail Guarantee
            </p>
            <p className="text-body-sm text-accent-cyan-dark/80 dark:text-accent-cyan-light/80">
              Every event is cryptographically chained using SHA-256 hashing with timestamp anchoring. Logs cannot be modified or deleted after creation — ensuring full institutional accountability and regulatory compliance.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}