import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, CardContent, CardHeader, Badge, Avatar, Textarea, EmptyState } from '../components/UI';
import { Layout } from '../components/Layout';
import {
  Send,
  Ticket as TicketIcon,
  History,
  LogOut,
  Menu,
  X,
  ChevronDown,
  CheckCircle,
  Bot,
} from 'lucide-react';
import { LANGUAGES, type Language, type Message, type AIAnalysis } from '../types';
import { analyzeRequest, generateTicketSummary } from '../services/aiService';
import { addMessage, getMessages, createTicket, getCurrentUser, loginAsDemoUser, logout, setCurrentUser, initializeDemoData } from '../services/storageService';

const QUICK_QUESTIONS = [
  'How do I apply for a bonafide certificate?',
  'I have a problem with my electricity bill.',
  'I want to report a payment issue.',
  'How can I reset my college portal password?',
  'When is the exam timetable releasing?',
  'How do I get a new ID card?',
];

const QUICK_QUESTIONS_KN = [
  'ಬಾನ್ಫೈಡ್ ಪ್ರಮಾಣ ಪತ್ರ ಹೇಗೆ ವಿನಂತಿ ಮಾಡುವುದು?',
  'ನನ್ನ ವಿದ್ಯುತ್ ಬಿಲ್‌ಗೆ ಸಮಸ್ಯೆ ಇದೆ.',
  'ಪಾವತಿ ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಬೇಕು.',
  'ಕಾಲೇಜ್ ಪೋರ್ಟಲ್ ಪಾಸ್ವರ್ಡ್ ಹೇಗೆ ರಿಸೆಟ್ ಮಾಡುವುದು?',
  'ಪರೀಕ್ಷೆ ಟೈಮ್‌ಟೇಬಲ್ ಯಾವಾಗുറ Wahlen?',
  'ಹೊಸ ID ಕಾರ್ಡ್ ಹೇಗೆ ಪಡೆಯುವುದು?',
];

export function UserDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => getCurrentUser() || loginAsDemoUser('student'));
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(user?.preferredLanguage || 'en');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  interface NewTicketState {
  originalRequest: string;
  analysis: AIAnalysis;
}

const [newTicket, setNewTicket] = useState<NewTicketState | null>(null);
  const [ticketCreated, setTicketCreated] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    initializeDemoData();
    const storedMessages = getMessages();
    setMessages(storedMessages);
    scrollToBottom();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLanguageChange = (lang: Language) => {
    setSelectedLanguage(lang);
    setShowLanguageSelector(false);
    if (user) {
      setUser({ ...user, preferredLanguage: lang });
      setCurrentUser({ ...user, preferredLanguage: lang });
    }
  };

  const getCurrentLanguage = () => LANGUAGES.find(l => l.code === selectedLanguage) || LANGUAGES[0];

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = inputValue.trim();
    if (!text || isProcessing) return;

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
      language: selectedLanguage,
    };

    setMessages(prev => [...prev, userMessage]);
    addMessage({ role: 'user', content: text, language: selectedLanguage });
    setInputValue('');
    setIsProcessing(true);

    // Add typing indicator
    const typingMessage: Message = {
      id: `typing-${Date.now()}`,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isTyping: true,
    };
    setMessages(prev => [...prev, typingMessage]);

    try {
      const history = messages
        .filter(m => m.role === 'user' || m.role === 'assistant')
        .slice(-6)
        .map(m => `${m.role}: ${m.content}`);

      const analysis = await analyzeRequest(text, history, selectedLanguage);

      // Remove typing indicator
      setMessages(prev => prev.filter(m => m.id !== typingMessage.id));

      const assistantMessage: Message = {
        id: `msg-${Date.now()}-assistant`,
        role: 'assistant',
        content: analysis.response,
        timestamp: new Date(),
        language: analysis.detectedLanguage,
        analysis,
      };

      setMessages(prev => [...prev, assistantMessage]);
      addMessage({
        role: 'assistant',
        content: analysis.response,
        language: analysis.detectedLanguage,
        analysis,
      });

      // If requires human, offer to create ticket
      if (analysis.requiresHuman && !analysis.answerAvailable) {
        setTimeout(() => {
          const ticketOfferMessage: Message = {
            id: `msg-${Date.now()}-ticket-offer`,
            role: 'assistant',
            content: getCurrentLanguage().code === 'kn'
              ? 'ಈ ವಿಷಯಕ್ಕೆ ನಮ್ಮ ಜ್ಞಾನ ಭಾಂಡಾರದಲ್ಲಿ ഉತ್ತರ ಇಲ್ಲ. सपೋರ್ಟ್ ಟಿಕೆಟ್ ರಚಿಸಲಾ?'
              : 'I couldn\'t find a verified answer for this. Would you like me to create a support ticket?',
            timestamp: new Date(),
            language: selectedLanguage,
          };
          setMessages(prev => [...prev, ticketOfferMessage]);
          addMessage({ role: 'assistant', content: ticketOfferMessage.content, language: selectedLanguage });
        }, 500);
      }
    } catch (error) {
      console.error('Error processing message:', error);
      setMessages(prev => prev.filter(m => m.id !== typingMessage.id));

      const errorMessage: Message = {
        id: `msg-${Date.now()}-error`,
        role: 'assistant',
        content: selectedLanguage === 'kn'
          ? 'ಕ್ಷಮಿಸಿ, ನಿಮ್ಮ ವಿನಂತಿ ಪ್ರಕ್ರಿಯೆಗೊಳಿಸುವ दौरान ದೋಷವ النتائج. ದಯವಿಟ್ಟು ಮರುಪ್ರಯತ್ನಿಸಿ.'
          : 'Sorry, there was an error processing your request. Please try again.',
        timestamp: new Date(),
        language: selectedLanguage,
      };
      setMessages(prev => [...prev, errorMessage]);
      addMessage({ role: 'assistant', content: errorMessage.content, language: selectedLanguage });
    } finally {
      setIsProcessing(false);
    }
  };

  const [createdTicketId, setCreatedTicketId] = useState<string | null>(null);

  const handleCreateTicket = async () => {
    if (!newTicket) return;

    setIsProcessing(true);
    try {
      const summary = await generateTicketSummary(newTicket.originalRequest || '', newTicket.analysis);
      const ticket = createTicket({
        userId: user?.id || 'user-001',
        userName: user?.name || 'Demo Student',
        originalRequest: newTicket.originalRequest || '',
        aiSummary: summary,
        category: newTicket.analysis.category,
        urgency: newTicket.analysis.urgency,
        language: newTicket.analysis.detectedLanguage,
        status: 'Open',
      });

      setCreatedTicketId(ticket.id);
      setTicketCreated(true);
      setShowTicketModal(false);

      const successMessage: Message = {
        id: `msg-${Date.now()}-success`,
        role: 'assistant',
        content: selectedLanguage === 'kn'
          ? `ಟಿಕೆಟ್ ರಚಿಸಲಾಗಿದೆ! ಟಿಕೆಟ್ ID: ${ticket.id}. ನಮ್ಮ सपೋರ್ಟ್ ತಂಡ ಶೀಘ್ರವಾಗಿ ಸಂಪರ್ಕಿಸಿ.`
          : `Ticket created! Ticket ID: ${ticket.id}. Our support team will contact you soon.`,
        timestamp: new Date(),
        language: selectedLanguage,
      };
      setMessages(prev => [...prev, successMessage]);
      addMessage({ role: 'assistant', content: successMessage.content, language: selectedLanguage });
    } catch (error) {
      console.error('Error creating ticket:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEscalateToTicket = (analysis: AIAnalysis, originalRequest: string) => {
    setNewTicket({
      originalRequest,
      analysis,
    });
    setShowTicketModal(true);
  };

  const handleQuickQuestion = (question: string) => {
    setInputValue(question);
    handleSendMessage();
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'Critical': return 'red';
      case 'High': return 'amber';
      case 'Medium': return 'blue';
      case 'Low': return 'green';
      default: return 'slate';
    }
  };

  const getCategoryBadge = (category: string) => {
    return (
      <Badge variant="blue" className="text-xs bg-blue-50 text-blue-700 border-blue-200 font-semibold">
        {category}
      </Badge>
    );
  };

  if (!user) {
    return null;
  }

  const currentLang = getCurrentLanguage();

  return (
    <Layout showHeader={false} showSidebar={false}>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowMobileMenu(!showMobileMenu)}
                  className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
                  aria-label="Toggle menu"
                >
                  {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-700 to-teal-500 flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-navy-900">Resolve<span className="text-blue-600">X</span></h1>
                    <p className="text-xs text-navy-500">Student Portal</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* Language Selector */}
                <div className="relative">
                  <button
                    onClick={() => setShowLanguageSelector(!showLanguageSelector)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-sm font-medium text-navy-700"
                    aria-label="Select language"
                  >
                    <span className="text-lg">{currentLang.flag}</span>
                    <span className="hidden sm:inline">{currentLang.name}</span>
                    <ChevronDown className="w-4 h-4" />
                  </button>

                  {showLanguageSelector && (
                    <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50 animate-fade-in">
                      {LANGUAGES.map(lang => (
                        <button
                          key={lang.code}
                          onClick={() => handleLanguageChange(lang.code)}
                          className={`w-full px-4 py-2 text-left flex items-center gap-2 text-sm transition-colors ${
                            selectedLanguage === lang.code ? 'bg-teal-50 text-teal-700' : 'text-navy-700 hover:bg-gray-50'
                          }`}
                        >
                          <span className="text-lg">{lang.flag}</span>
                          <span>{lang.name}</span>
                          {selectedLanguage === lang.code && <CheckCircle className="w-4 h-4 text-teal-600 ml-auto" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* User Menu */}
                <div className="flex items-center gap-3">
                  <Avatar name={user.name} size="sm" />
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-medium text-navy-900">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                  <button
                    onClick={() => { logout(); navigate('/'); }}
                    className="p-2 rounded-lg hover:bg-gray-100 text-navy-500 transition-colors"
                    aria-label="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Mobile Sidebar */}
          {showMobileMenu && (
            <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setShowMobileMenu(false)} />
          )}
          <aside className={`lg:hidden fixed top-16 left-0 w-64 bg-white border-r border-gray-200 h-[calc(100vh-4rem)] z-50 transform transition-transform duration-300 ${
            showMobileMenu ? 'translate-x-0' : '-translate-x-full'
          }`}>
            <nav className="p-4 space-y-1">
              <button
                onClick={() => { setShowHistory(true); setShowMobileMenu(false); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-navy-600 hover:bg-teal-50 hover:text-teal-700 transition-colors font-medium text-sm"
              >
                <History className="w-5 h-5" />
                Request History
              </button>
              <button
                onClick={() => navigate('/user/tickets')}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-navy-600 hover:bg-teal-50 hover:text-teal-700 transition-colors font-medium text-sm"
              >
                <TicketIcon className="w-5 h-5" />
                My Tickets
              </button>
            </nav>
          </aside>

          {/* Main Chat Area */}
          <main className="flex-1 flex flex-col min-w-0">
            {/* Chat Header */}
            <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="font-semibold text-navy-900">Resolve<span className="text-blue-600">X</span> Assistant</h2>
                  <p className="text-xs text-gray-500">Powered by ResolveX AI • {currentLang.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowHistory(!showHistory)}
                  className="p-2 rounded-lg hover:bg-gray-100 text-navy-500 transition-colors"
                  aria-label="Request history"
                >
                  <History className="w-5 h-5" />
                </button>
                <button
                  onClick={() => navigate('/user/tickets')}
                  className="p-2 rounded-lg hover:bg-gray-100 text-navy-500 transition-colors"
                  aria-label="My tickets"
                >
                  <TicketIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6" role="log" aria-live="polite">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center">
                  <div className="w-16 h-16 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 mb-4">
                    <Bot className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-medium text-navy-900 mb-2">Welcome to Resolve<span className="text-blue-600">X</span>!</h3>
                  <p className="text-gray-500 mb-6 max-w-xs">
                    Ask me anything about college services in your preferred language.
                    I can help with admissions, exams, fees, portal access, and more.
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center max-w-md">
                    {(() => {
                      const questions = currentLang.code === 'kn' ? QUICK_QUESTIONS_KN : QUICK_QUESTIONS;
                      return questions.slice(0, 4).map((q, i) => (
                        <button
                          key={i}
                          onClick={() => handleQuickQuestion(q)}
                          className="btn-secondary text-xs px-3 py-1.5"
                        >
                          {q}
                        </button>
                      ));
                    })()}
                  </div>
                </div>
              )}

              {messages.map((message, index) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {message.role === 'assistant' && (
                    <Avatar name="ResolveX" size="sm" className="mt-1 flex-shrink-0" />
                  )}
                  <div
                    className={`max-w-[75%] ${message.role === 'user' ? 'text-right' : 'text-left'}`}
                  >
                    <div
                      className={`inline-block px-4 py-2.5 rounded-2xl ${
                        message.role === 'user'
                          ? 'bg-gradient-to-r from-teal-700 to-teal-500 text-white rounded-br-md'
                          : 'bg-white text-navy-900 border border-gray-200 rounded-bl-md shadow-sm'
                      }`}
                    >
                      {message.isTyping ? (
                        <div className="typing-indicator">
                          <span></span>
                          <span></span>
                          <span></span>
                        </div>
                      ) : (
                        <>
                          <p className="whitespace-pre-wrap">{message.content}</p>
                          {message.analysis && (
                            <div className="mt-2 pt-2 border-t border-gray-200 space-y-1 text-xs">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Badge variant={getUrgencyColor(message.analysis.urgency) as any} className="text-xs">
                                  {message.analysis.urgency}
                                </Badge>
                                {getCategoryBadge(message.analysis.category)}
                                <Badge variant="default" className="text-xs">
                                  {message.analysis.detectedLanguage.toUpperCase()}
                                </Badge>
                                {message.analysis.answerAvailable && (
                                  <Badge variant="green" className="text-xs">
                                    Knowledge Based
                                  </Badge>
                                )}
                                {message.analysis.requiresHuman && (
                                  <Badge variant="amber" className="text-xs">
                                    Needs Human
                                  </Badge>
                                )}
                              </div>
                              {message.analysis.knowledgeSource && (
                                <p className="text-gray-500 text-xs">
                                  Source: {message.analysis.knowledgeSource}
                                </p>
                              )}
                              {message.analysis.requiresHuman && !message.analysis.answerAvailable && (
                                <button
                                  onClick={() => handleEscalateToTicket(message.analysis!, message.content)}
                                  className="mt-2 btn-secondary text-xs"
                                >
                                  Create Support Ticket
                                </button>
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{formatTime(message.timestamp)}</p>
                  </div>
                  {message.role === 'user' && (
                    <Avatar name={user.name} size="sm" className="mt-1 flex-shrink-0" />
                  )}
                </div>
              ))}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="bg-white border-t border-gray-200 p-4">
              <form onSubmit={handleSendMessage} className="flex flex-col gap-3">
                <div className="flex items-end gap-2">
                  <Textarea
                    ref={textareaRef}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={currentLang.code === 'kn'
                      ? 'ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಇಲ್ಲಿ ಲೇಖಿಸಿ...'
                      : 'Type your question here...'}
                    rows={1}
                    className="min-h-[48px] max-h-32 resize-none pr-12"
                    disabled={isProcessing}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                  />
                  <Button
                    type="submit"
                    size="md"
                    disabled={!inputValue.trim() || isProcessing}
                    loading={isProcessing}
                    className="h-10 flex-shrink-0"
                    aria-label="Send message"
                  >
                    <Send className="w-5 h-5" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(() => {
                    const questions = currentLang.code === 'kn' ? QUICK_QUESTIONS_KN : QUICK_QUESTIONS;
                    return questions.slice(0, 3).map((q, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleQuickQuestion(q)}
                        disabled={isProcessing}
                        className="btn-ghost text-xs px-3 py-1.5"
                      >
                        {q}
                      </button>
                    ));
                  })()}
                </div>
              </form>
            </div>
          </main>

          {/* History Panel */}
          {showHistory && (
            <aside className="lg:w-96 w-full lg:hidden fixed bottom-0 right-0 top-16 bg-white border-l border-gray-200 z-40 transform transition-transform duration-300">
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                  <h3 className="font-semibold text-navy-900">Request History</h3>
                  <button
                    onClick={() => setShowHistory(false)}
                    className="p-2 rounded-lg hover:bg-gray-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                  {messages.filter(m => m.role === 'user').length === 0 ? (
                    <EmptyState
                      icon={<History className="w-8 h-8" />}
                      title="No requests yet"
                      description="Your conversation history will appear here."
                    />
                  ) : (
                    <div className="space-y-3">
                      {messages
                        .filter(m => m.role === 'user')
                        .slice()
                        .reverse()
                        .map((msg) => (
                          <div
                            key={msg.id}
                            className="p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-teal-300 transition-colors cursor-pointer"
                            onClick={() => {
                              const msgIndex = messages.findIndex(m => m.id === msg.id);
                              if (msgIndex !== -1) {
                                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
                              }
                            }}
                          >
                            <p className="font-medium text-navy-900 text-sm line-clamp-2">{msg.content}</p>
                            <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                              <span>{formatTime(msg.timestamp)}</span>
                              {msg.analysis && (
                                <>
                                  <Badge variant={getUrgencyColor(msg.analysis.urgency) as any} className="text-[10px]">
                                    {msg.analysis.urgency}
                                  </Badge>
                                  <Badge variant="blue" className="text-[10px]">{msg.analysis.category}</Badge>
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </aside>
          )}
        </div>

        {/* Ticket Creation Modal */}
        {showTicketModal && newTicket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in" onClick={() => setShowTicketModal(false)}>
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full animate-slide-up" onClick={e => e.stopPropagation()}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-navy-900">Create Support Ticket</h3>
                  <button onClick={() => setShowTicketModal(false)} className="p-1 rounded hover:bg-gray-100">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-navy-700">Issue Summary</label>
                  <p className="text-sm text-navy-900 bg-gray-50 p-3 rounded-lg">{newTicket.analysis?.summary || newTicket.originalRequest}</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant={getUrgencyColor(newTicket.analysis?.urgency || 'Medium') as any}>
                    {newTicket.analysis?.urgency}
                  </Badge>
                  <Badge variant="blue">{newTicket.analysis?.category}</Badge>
                  <Badge variant="default">{newTicket.analysis?.detectedLanguage.toUpperCase()}</Badge>
                </div>
                <div className="pt-2 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    {selectedLanguage === 'kn'
                      ? 'ಈ ಟಿಕೆಟ್ सपೋರ್ಟ್ ತಂಡಕ್ಕೆ ಹೋಗುತ್ತದೆ. ಅವರು ಶೀಘ್ರವಾಗಿ ಸಂಪರ್ಕಿಸುತ್ತಾರೆ.'
                      : 'This ticket will be sent to our support team. They will contact you shortly.'
                    }
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => setShowTicketModal(false)} className="flex-1">
                    Cancel
                  </Button>
                  <Button onClick={handleCreateTicket} loading={isProcessing} className="flex-1">
                    Create Ticket
                  </Button>
                </div>
              </CardContent>
            </div>
          </div>
        )}

        {/* Ticket Created Success Modal */}
        {ticketCreated && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in" onClick={() => setTicketCreated(false)}>
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full animate-slide-up" onClick={e => e.stopPropagation()}>
              <CardContent className="py-8 px-6 text-center">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-navy-900 mb-2">Ticket Created Successfully!</h3>
                <p className="text-gray-600 mb-4">
                  {selectedLanguage === 'kn'
                    ? `ಟಿಕೆಟ್ ID: ${createdTicketId}. ನಮ್ಮ ತಂಡ ತ್ವರಿತವಾಗಿ ಪ್ರತಿಕ್ರಿಯಿಸುತ್ತದೆ.`
                    : `Ticket ID: ${createdTicketId}. Our team will respond shortly.`
                  }
                </p>
                <Button onClick={() => { setTicketCreated(false); setNewTicket(null); setCreatedTicketId(null); }} className="w-full">
                  Continue Chatting
                </Button>
              </CardContent>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}