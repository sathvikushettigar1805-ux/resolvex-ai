import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  MessageSquare,
  Ticket,
  LayoutDashboard,
  History,
  BookOpen,
  LifeBuoy,
  Shield
} from 'lucide-react'
import { Badge } from '../ui/Badge'

export function Sidebar({ currentRole }) {
  const userNav = [
    { to: '/app/chat', label: 'AI Assistant', icon: MessageSquare },
    { to: '/app/tickets', label: 'My Requests & Tickets', icon: Ticket },
    { to: '/app/help', label: 'Help & Knowledge Base', icon: BookOpen }
  ]

  const adminNav = [
    { to: '/app/dashboard', label: 'Staff Dashboard', icon: LayoutDashboard },
    { to: '/app/tickets', label: 'Ticket Management', icon: Ticket },
    { to: '/app/audit', label: 'Audit Trail', icon: History },
    { to: '/app/chat', label: 'AI Assistant Interface', icon: MessageSquare }
  ]

  const items = currentRole === 'admin' ? adminNav : userNav

  return (
    <aside className="w-64 flex-shrink-0 border-r border-base-200 dark:border-base-800 bg-base-0 dark:bg-base-900 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between">
      <div className="space-y-6">
        {/* Navigation Category Label */}
        <div>
          <div className="px-3 mb-2 flex items-center justify-between">
            <span className="text-caption font-semibold tracking-wider text-base-500 uppercase">
              {currentRole === 'admin' ? 'Staff Workspace' : 'Student Portal'}
            </span>
            {currentRole === 'admin' && (
              <Badge variant="danger" className="text-[10px] py-0 px-1">
                Admin Active
              </Badge>
            )}
          </div>

          <nav className="space-y-1">
            {items.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-md text-body-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-accent-cyan/10 text-accent-cyan dark:bg-accent-cyan/20'
                        : 'text-base-600 dark:text-base-400 hover:bg-base-100 dark:hover:bg-base-800 hover:text-base-900 dark:hover:text-base-100'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Footer system status note */}
      <div className="p-3 rounded-lg bg-base-100 dark:bg-base-800 border border-base-200 dark:border-base-700">
        <div className="flex items-center gap-2 text-caption font-medium text-base-700 dark:text-base-300 mb-1">
          <span className="w-2 h-2 rounded-full bg-accent-emerald animate-pulse" />
          <span>System Connected</span>
        </div>
        <p className="text-[11px] text-base-500">
          FastAPI + SQLite backend sync target: {import.meta.env.VITE_API_HOST || 'localhost:8000'}
        </p>
      </div>
    </aside>
  )
}