import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, ProtectedRoute } from './components/AuthProvider';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { UserDashboard } from './pages/UserDashboard';
import { UserTickets } from './pages/UserTickets';
import { AdminDashboard } from './pages/AdminDashboard';
import { GrievancePage } from './pages/GrievancePage';
import { AntiRaggingPage } from './pages/AntiRaggingPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/user"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <UserDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/tickets"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <UserTickets />
              </ProtectedRoute>
            }
          />
          <Route
            path="/grievance"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <GrievancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/anti-ragging"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <AntiRaggingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;