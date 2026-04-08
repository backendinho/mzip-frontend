import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Header from './components/Header.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import AuthCallback from './pages/AuthCallback.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Participation from './pages/Participation.jsx'
import Members from './pages/Members.jsx'
import Apply from './pages/Apply.jsx'
import Calendar from './pages/Calendar.jsx'
import LeaveManagement from './pages/LeaveManagement.jsx'

function WithHeader({ children }) {
  return (
    <>
      <Header />
      <main style={{ minHeight: 'calc(100vh - 64px)' }}>
        {children}
      </main>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* 헤더 없는 페이지 */}
          <Route path="/login" element={<Login />} />
          <Route path="/auth/callback" element={<AuthCallback />} />

          {/* 헤더 있는 페이지 */}
          <Route path="/" element={<WithHeader><Home /></WithHeader>} />
          <Route path="/apply" element={<WithHeader><Apply /></WithHeader>} />
          <Route
            path="/calendar"
            element={
              <WithHeader>
                <ProtectedRoute>
                  <Calendar />
                </ProtectedRoute>
              </WithHeader>
            }
          />
          <Route
            path="/participation"
            element={
              <WithHeader>
                <ProtectedRoute>
                  <Participation />
                </ProtectedRoute>
              </WithHeader>
            }
          />
          <Route
            path="/leaves"
            element={
              <WithHeader>
                <ProtectedRoute>
                  <LeaveManagement />
                </ProtectedRoute>
              </WithHeader>
            }
          />
          <Route
            path="/dashboard"
            element={
              <WithHeader>
                <ProtectedRoute adminOnly>
                  <Dashboard />
                </ProtectedRoute>
              </WithHeader>
            }
          />
          <Route
            path="/members"
            element={
              <WithHeader>
                <ProtectedRoute adminOnly>
                  <Members />
                </ProtectedRoute>
              </WithHeader>
            }
          />
          <Route path="*" element={<WithHeader><Home /></WithHeader>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
