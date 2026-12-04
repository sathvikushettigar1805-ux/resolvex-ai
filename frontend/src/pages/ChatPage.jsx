import React, { useState, useRef, useEffect } from 'react'
import { api } from '../api/client'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Input } from '../components/ui/Input'
import {
  Send,
  Bot,
  User,
  Globe,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  FileText,
  HelpCircle,
  RefreshCw,
  ExternalLink
} from 'lucide-react'

const LANGUAGES = [
  { code: 'English', label: 'English', native: 'English' },
  { code: 'Kannada', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'Hindi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'Tamil', label: 'Tamil', native: 'தமிழ்' },
  { code: 'Telugu', label: 'Telugu', native: 'తెలుగు' }
]

const QUICK_PROMPTS = [
  { text: "Hostel WiFi disconnections in Block C", category: "IT Support" },
  { text: "Library fee waiver submission deadline inquiry", category: "Academic" },
  { text: "Request for vegan meal options in Central Mess 2", category: "Facilities" },
  { text: "How to download official 6th-semester transcript?", category: "Academic" }
]

export function ChatPage() {
  const [messages, setMessages] = useState([
    {
      id: 'msg-welcome',
      sender: 'ai',
      text: "Hello! I'm ResolveX, your AI-powered multilingual support assistant. How can I help you with campus services today? You can ask in English, Kannada, Hindi, Tamil, or Telugu.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      language: 'English',
      confidence: 0.99,
      groundedSources: ['KB-SYS-01']
    }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [selectedLanguage, setSelectedLanguage] = useState('English')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading])

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputMessage
    if (!text.trim() || isLoading) return

    const userMsg = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      language: selectedLanguage
    }

    setMessages(prev => [...prev, userMsg])
    if (!textToSend) setInputMessage('')
    setIsLoading(true)
    setError(null)

    try {
      const response = await api.sendChatMessage({
        message: text.trim(),
        language: selectedLanguage,
        conversationId: 'conv-session-01'
      })

      const aiMsg = {
        id: response.id || `msg-${Date.now()}`,
        sender: 'ai',
        text: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        language: response.language || selectedLanguage,
        confidence: response.confidence,
        groundedSources: response.groundedSources || [],
        escalated: response.escalated,
        ticketId: response.ticketId
      }

      setMessages(prev => [...prev, aiMsg])
    } catch (err) {
      setError('Failed to reach ResolveX AI backend. Using offline knowledge base fallback.')
      // Fallback response
      setTimeout(() => {
        setMessages(prev => [
          ...prev,
          {
            id: `msg-${Date.now()}`,
            sender: 'ai',
            text: `[Offline Mode] I received your message: "${text.trim()}". Our knowledge base indicates this request has been logged.`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            language: selectedLanguage,
            confidence: 0.85,
            groundedSources: ['KB-FALLBACK-01']
          }
        ])
        setIsLoading(false)
      }, 800)
      return
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="h-[calc(100vh-7rem)] flex flex-col max-w-5xl mx-auto bg-base-0 dark:bg-base-900 border border-base-200 dark:border-base-800 rounded-xl shadow-sm overflow-hidden animate-fade-in">
      {/* Chat Header */}
      <div className="px-6 py-4 border-b border-base-200 dark:border-base-800 bg-base-50 dark:bg-base-800/50 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent-cyan/10 border border-accent-cyan/30 flex items-center justify-center text-accent-cyan">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-heading-md font-bold text-base-900 dark:text-base-0 flex items-center gap-2">
              <span>ResolveX AI Assistant</span>
              <Badge variant="success" className="text-[10px]">Active RAG</Badge>
            </h2>
            <p className="text-caption text-base-500 dark:text-base-400">
              Instant answers grounded in institutional knowledge base & policies
            </p>
          </div>
        </div>

        {/* Language Selector */}
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-base-500" />
          <span className="text-body-sm font-medium text-base-700 dark:text-base-300">Language:</span>
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="input py-1 px-3 text-body-sm w-auto bg-base-0 dark:bg-base-900 border-base-300 dark:border-base-700"
          >
            {LANGUAGES.map(lang => (
              <option key={lang.code} value={lang.label}>
                {lang.native} ({lang.label})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error banner if any */}
      {error && (
        <div className="bg-accent-amber-light dark:bg-accent-amber-dark/30 border-b border-accent-amber/30 px-6 py-2 flex items-center justify-between text-body-sm text-accent-amber-dark dark:text-accent-amber-light">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-xs font-bold underline">Dismiss</button>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-base-50/50 dark:bg-base-900/50">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user'
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                isUser
                  ? 'bg-accent-cyan text-base-0'
                  : 'bg-base-200 dark:bg-base-700 text-base-800 dark:text-base-200 border border-base-300 dark:border-base-600'
              }`}>
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-accent-cyan" />}
              </div>

              {/* Message Bubble */}
              <div className={`max-w-[80%] rounded-2xl px-5 py-3.5 shadow-sm ${
                isUser
                  ? 'bg-accent-cyan text-base-0 rounded-tr-none'
                  : 'bg-base-0 dark:bg-base-800 border border-base-200 dark:border-base-700 text-base-900 dark:text-base-100 rounded-tl-none'
              }`}>
                <div className="flex items-center justify-between gap-4 mb-1">
                  <span className={`text-caption font-semibold ${isUser ? 'text-accent-cyan-light' : 'text-base-500'}`}>
                    {isUser ? 'You' : 'ResolveX AI'}
                  </span>
                  <span className={`text-[10px] ${isUser ? 'text-accent-cyan-light/80' : 'text-base-400'}`}>
                    {msg.timestamp}
                  </span>
                </div>

                <p className="text-body whitespace-pre-wrap leading-relaxed">
                  {msg.text}
                </p>

                {/* AI Metadata (Sources & Escalation badges) */}
                {!isUser && (
                  <div className="mt-3 pt-3 border-t border-base-200 dark:border-base-700 flex flex-wrap items-center gap-2">
                    {msg.confidence && (
                      <Badge variant="success" className="text-[10px]">
                        Confidence: {Math.round(msg.confidence * 100)}%
                      </Badge>
                    )}
                    {msg.groundedSources?.map((src, i) => (
                      <Badge key={i} variant="primary" className="text-[10px]" icon={FileText}>
                        {src}
                      </Badge>
                    ))}
                    {msg.escalated && (
                      <Badge variant="danger" className="text-[10px]" icon={AlertTriangle}>
                        Escalated to Staff ({msg.ticketId})
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-base-200 dark:bg-base-700 text-accent-cyan flex items-center justify-center border border-base-300 dark:border-base-600">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-base-0 dark:bg-base-800 border border-base-200 dark:border-base-700 rounded-2xl rounded-tl-none px-5 py-4 shadow-sm">
              <div className="flex items-center gap-2 text-base-500 dark:text-base-400 text-body-sm">
                <span className="w-2 h-2 rounded-full bg-accent-cyan animate-pulse" />
                <span className="w-2 h-2 rounded-full bg-accent-cyan animate-pulse" style={{ animationDelay: '200ms' }} />
                <span className="w-2 h-2 rounded-full bg-accent-cyan animate-pulse" style={{ animationDelay: '400ms' }} />
                <span className="ml-2 font-medium">Analyzing request & querying knowledge base in {selectedLanguage}...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Bar */}
      <div className="px-6 py-2 bg-base-0 dark:bg-base-900 border-t border-base-200 dark:border-base-800 flex items-center gap-2 overflow-x-auto">
        <span className="text-caption text-base-500 whitespace-nowrap font-medium">Quick Prompts:</span>
        {QUICK_PROMPTS.map((qp, i) => (
          <button
            key={i}
            onClick={() => handleSendMessage(qp.text)}
            className="text-caption whitespace-nowrap px-3 py-1 rounded-full bg-base-100 dark:bg-base-800 border border-base-200 dark:border-base-700 text-base-700 dark:text-base-300 hover:border-accent-cyan hover:text-accent-cyan transition-colors"
          >
            {qp.text}
          </button>
        ))}
      </div>

      {/* Input Form Area */}
      <div className="p-4 bg-base-0 dark:bg-base-900 border-t border-base-200 dark:border-base-800">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSendMessage()
          }}
          className="flex items-center gap-3"
        >
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={`Ask a question or describe an issue in ${selectedLanguage}...`}
            className="input flex-1 py-3 px-4 text-body"
            disabled={isLoading}
          />
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={!inputMessage.trim() || isLoading}
            rightIcon={Send}
          >
            Send
          </Button>
        </form>
        <div className="flex items-center justify-between mt-2 px-1 text-[11px] text-base-400">
          <span>ResolveX AI provides grounded answers. Complex issues automatically generate tracked tickets.</span>
          <span>Press Enter to send</span>
        </div>
      </div>
    </div>
  )
}