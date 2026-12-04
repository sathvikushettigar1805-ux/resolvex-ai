import React, { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { LandingPage } from './components/landing/LandingPage'
import { ChatPage } from './pages/ChatPage'
import { TicketPage } from './pages/TicketPage'
import { DashboardPage } from './pages/DashboardPage'
import { HelpPage } from './pages/HelpPage'
import { AuditPage } from './pages/AuditPage'

export function App() {
  const [currentRole, setCurrentRole] = useState('user') // 'user' | 'admin'

  const handleRoleToggle = () => {
    setCurrentRole(prev => (prev === 'user' ? 'admin' : 'user'))
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page with Liquid Scroll Effect */}
        <Route path="/" element={<LandingPage />} />

        {/* Application Shell Routes */}
        <Route path="/app" element={<AppLayout currentRole={currentRole} onRoleToggle={handleRoleToggle} />}>
          <Route index element={<Navigate to="/app/chat" replace />} />
          <Route path="chat" element={<ChatPage />} />
          <Route path="tickets" element={<TicketPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="help" element={<HelpPage />} />
          <Route path="audit" element={<AuditPage />} />
        </Route>

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App