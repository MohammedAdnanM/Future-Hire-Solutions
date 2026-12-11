import { useEffect, useRef } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider } from './context/ToastContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import { CourseProvider } from './context/CourseContext'
import ProtectedRoute from './components/common/ProtectedRoute'
import AdminLayout from './components/layout/AdminLayout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import CoursesPage from './pages/CoursesPage'
import CurriculumPage from './pages/CurriculumPage'
import EnrollmentsPage from './pages/EnrollmentsPage'
import AnalyticsPage from './pages/AnalyticsPage'
import SettingsPage from './pages/SettingsPage'
import DirectorPage from './pages/DirectorPage'

function RootRedirect() {
  const { isAuthenticated } = useAuth()
  return <Navigate to={isAuthenticated ? '/admin/dashboard' : '/login'} replace />
}

// Always start from a clean login when arriving via the public "Admin Login" link.
// The landing page runs on a different origin (e.g. :3000 vs :5173), so it cannot
// clear this origin's session itself — the logout has to happen here.
function LogoutRoute() {
  const { logout, isAuthenticated } = useAuth()
  const didLogout = useRef(false)

  useEffect(() => {
    if (!didLogout.current) {
      didLogout.current = true
      logout()
    }
  }, [logout])

  if (isAuthenticated) return null
  return <Navigate to="/login" replace />
}

function AnimatedRoutes() {
  const location = useLocation()

  // Content transitions are handled once, inside AdminLayout, so the page
  // crossfade does not stack with a second animation on the page itself.
  const wrapPage = (element) => element

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname.startsWith('/admin') ? 'admin-shell' : location.pathname}>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/logout" element={<LogoutRoute />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={wrapPage(<DashboardPage />)} />
          <Route path="courses" element={wrapPage(<CoursesPage />)} />
          <Route path="curriculum" element={wrapPage(<CurriculumPage />)} />
          <Route path="enrollments" element={wrapPage(<EnrollmentsPage />)} />
          <Route path="analytics" element={wrapPage(<AnalyticsPage />)} />
          <Route path="director" element={wrapPage(<DirectorPage />)} />
          <Route path="settings" element={wrapPage(<SettingsPage />)} />
        </Route>

        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <CourseProvider>
            <HashRouter>
              <AnimatedRoutes />
            </HashRouter>
          </CourseProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
