import React from 'react'
import { Outlet } from 'react-router-dom'
import { Navbar } from './Navbar'
import { Sidebar } from './Sidebar'

export function AppLayout({ currentRole, onRoleToggle }) {
  return (
    <div className="min-h-screen flex flex-col bg-base-50 dark:bg-base-900 transition-colors">
      <Navbar currentRole={currentRole} onRoleToggle={onRoleToggle} />
      <div className="flex flex-1">
        <Sidebar currentRole={currentRole} />
        <main id="main-content" className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}