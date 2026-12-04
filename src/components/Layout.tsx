import type { ReactNode } from 'react';
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Shield,
  MessageSquare,
  Ticket,
  BarChart3,
  Users,
  LogOut,
  Menu,
  X,
  Sparkles,
  ChevronRight,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import { getCurrentUser, logout } from '../services/storageService';

interface LayoutProps {
  children: ReactNode;
  showHeader?: boolean;
  showSidebar?: boolean;
}

export function Layout({ children, showHeader = true, showSidebar = false }: LayoutProps) {
  const user = getCurrentUser();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {showHeader && <Header onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)} />}

      <div className="flex-1 flex">
        {showSidebar && <Sidebar />}
        <main className="flex-1 flex flex-col min-w-0">
          {children}
        </main>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-72 bg-white shadow-2xl p-6 flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-bold text-lg text-slate-900 tracking-tight">ResolveX</h2>
                  <p className="text-xs text-blue-600 font-medium">Campus Intelligence</p>
                </div>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="space-y-2 flex-1">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${
                  location.pathname === '/' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Sparkles className="w-5 h-5" />
                Home / Landing
              </Link>
              <Link
                to="/user"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${
                  location.pathname === '/user' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <MessageSquare className="w-5 h-5" />
                AI Campus Assistant
              </Link>
              <Link
                to="/grievance"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${
                  location.pathname === '/grievance' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <FileText className="w-5 h-5" />
                Grievance & Complaints
              </Link>
              <Link
                to="/anti-ragging"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${
                  location.pathname === '/anti-ragging' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <AlertTriangle className="w-5 h-5 text-red-500" />
                Anti-Ragging Helpline
              </Link>
              <Link
                to="/user/tickets"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${
                  location.pathname === '/user/tickets' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Ticket className="w-5 h-5" />
                Track Tickets
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors ${
                  location.pathname.startsWith('/admin') ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <BarChart3 className="w-5 h-5" />
                Admin Dashboard
              </Link>
            </nav>

            {user && (
              <div className="pt-6 border-t border-slate-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center">
                    {user.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{user.name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => { logout(); navigate('/'); setMobileMenuOpen(false); }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-red-600 hover:bg-red-50 font-medium text-sm transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Header({ onToggleMobileMenu }: { onToggleMobileMenu: () => void }) {
  const user = getCurrentUser();
  const navigate = useNavigate();

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          <div className="flex items-center gap-4">
            <button
              onClick={onToggleMobileMenu}
              className="lg:hidden p-2 rounded-xl hover:bg-slate-100 text-slate-600"
              aria-label="Toggle mobile menu"
            >
              <Menu className="w-6 h-6" />
            </button>
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-xl gradient-primary flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-xl text-slate-900 tracking-tight">ResolveX</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 uppercase tracking-wider">AI RAG</span>
                </div>
                <p className="text-xs text-slate-500 font-medium">Understand. Resolve. Connect.</p>
              </div>
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
            <Link
              to="/"
              className="px-4 py-2 rounded-lg font-medium text-sm text-slate-600 hover:text-slate-900 hover:bg-white transition-all"
            >
              Overview
            </Link>
            <Link
              to="/user"
              className="px-4 py-2 rounded-lg font-medium text-sm text-slate-600 hover:text-slate-900 hover:bg-white transition-all flex items-center gap-1.5"
            >
              <MessageSquare className="w-4 h-4 text-blue-500" />
              AI Assistant
            </Link>
            <Link
              to="/grievance"
              className="px-4 py-2 rounded-lg font-medium text-sm text-slate-600 hover:text-slate-900 hover:bg-white transition-all flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4 text-cyan-500" />
              Grievances
            </Link>
            <Link
              to="/anti-ragging"
              className="px-4 py-2 rounded-lg font-medium text-sm text-slate-600 hover:text-slate-900 hover:bg-white transition-all flex items-center gap-1.5"
            >
              <AlertTriangle className="w-4 h-4 text-red-500" />
              Anti-Ragging
            </Link>
            <Link
              to="/admin"
              className="px-4 py-2 rounded-lg font-medium text-sm text-slate-600 hover:text-slate-900 hover:bg-white transition-all flex items-center gap-1.5"
            >
              <BarChart3 className="w-4 h-4 text-teal-500" />
              Admin Portal
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                  <p className="text-xs text-blue-600 font-medium capitalize">{user.role}</p>
                </div>
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white font-bold shadow-sm">
                  {user.name.slice(0, 2).toUpperCase()}
                </div>
                <button
                  onClick={() => { logout(); navigate('/'); }}
                  className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-red-600 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/user"
                  className="btn btn-secondary btn-md"
                >
                  Student Login
                </Link>
                <Link
                  to="/admin"
                  className="btn btn-primary btn-md shadow-lg shadow-blue-500/20"
                >
                  Admin Portal
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function Sidebar() {
  const location = useLocation();

  const navItems = [
    { label: 'Overview Dashboard', href: '/admin', icon: BarChart3 },
    { label: 'Support Tickets', href: '/admin/tickets', icon: Ticket },
    { label: 'AI Request Logs', href: '/admin/requests', icon: MessageSquare },
    { label: 'Department Analytics', href: '/admin/departments', icon: Users },
    { label: 'Grievance Queue', href: '/admin/grievances', icon: FileText },
    { label: 'Anti-Ragging Alerts', href: '/admin/ragging', icon: AlertTriangle },
  ];

  return (
    <aside className="w-72 bg-white border-r border-slate-200 hidden lg:block min-h-[calc(100vh-4.5rem)] sticky top-[4.5Nrem]">
      <div className="p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4 px-3">Administration</p>
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href || (item.href !== '/admin' && location.pathname.startsWith(item.href));
            return (
              <Link
                key={item.label}
                to={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 shadow-sm font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {isActive && <ChevronRight className="w-4 h-4 ml-auto text-blue-500" />}
              </Link>
            );
          })}
        </nav>

        <div className="mt-8 p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-blue-950 text-white">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider">FastAPI RAG Node</span>
          </div>
          <p className="text-xs text-slate-300 mb-3">Gemini 1.5 Flash embedding pipeline active and synced.</p>
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
            <span>Status: Online</span>
            <span className="text-green-400 font-semibold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-ping"></span> 99.9%
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}