import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { MessageSquare, Shield, HelpCircle, Layers, User, Sparkles } from 'lucide-react'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'

export function Navbar({ currentRole, onRoleToggle }) {
  const location = useLocation()
  const isLanding = location.pathname === '/'

  return (
    <header className="sticky top-0 z-sticky bg-base-0/90 dark:bg-base-900/90 backdrop-blur-md border-b border-base-200 dark:border-base-800 transition-colors">
      <div className="container flex items-center justify-between h-16">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-base-900 dark:text-base-0">
          <div className="w-8 h-8 rounded-lg bg-accent-cyan/10 border border-accent-cyan/30 flex items-center justify-center text-accent-cyan">
            <Sparkles className="w-5 h-5" />
          </div>
          <span>Resolve<span className="text-accent-cyan">X</span></span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            to="/"
            className={`text-body-sm font-medium transition-colors ${
              location.pathname === '/' ? 'text-accent-cyan' : 'text-base-600 dark:text-base-400 hover:text-base-900 dark:hover:text-base-100'
            }`}
          >
            Home
          </Link>
          <Link
            to="/app/chat"
            className={`text-body-sm font-medium transition-colors ${
              location.pathname.startsWith('/app/chat') ? 'text-accent-cyan' : 'text-base-600 dark:text-base-400 hover:text-base-900 dark:hover:text-base-100'
            }`}
          >
            AI Assistant
          </Link>
          <Link
            to="/app/tickets"
            className={`text-body-sm font-medium transition-colors ${
              location.pathname.startsWith('/app/tickets') ? 'text-accent-cyan' : 'text-base-600 dark:text-base-400 hover:text-base-900 dark:hover:text-base-100'
            }`}
          >
            My Requests
          </Link>
          {currentRole === 'admin' && (
            <Link
              to="/app/dashboard"
              className={`text-body-sm font-medium transition-colors ${
                location.pathname.startsWith('/app/dashboard') ? 'text-accent-cyan' : 'text-base-600 dark:text-base-400 hover:text-base-900 dark:hover:text-base-100'
              }`}
            >
              Staff Dashboard
            </Link>
          )}
        </nav>

        {/* Controls & Role Toggle */}
        <div className="flex items-center gap-3">
          {/* Role Toggle Switcher */}
          <button
            onClick={onRoleToggle}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-base-300 dark:border-base-700 bg-base-100 dark:bg-base-800 text-body-sm hover:border-accent-cyan transition-colors"
            title="Toggle between User and Staff mode for testing"
          >
            {currentRole === 'admin' ? (
              <>
                <Shield className="w-4 h-4 text-accent-rose" />
                <span className="font-medium text-base-800 dark:text-base-200">Staff Mode</span>
                <Badge variant="danger" className="text-[10px] py-0 px-1.5">Admin</Badge>
              </>
            ) : (
              <>
                <User className="w-4 h-4 text-accent-cyan" />
                <span className="font-medium text-base-800 dark:text-base-200">User Mode</span>
                <Badge variant="primary" className="text-[10px] py-0 px-1.5">Student</Badge>
              </>
            )}
          </button>

          {isLanding ? (
            <Link to="/app/chat">
              <Button variant="primary" size="sm">
                Launch App
              </Button>
            </Link>
          ) : (
            <Link to="/">
              <Button variant="outline" size="sm">
                Landing Page
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}