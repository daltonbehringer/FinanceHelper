import { Component, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { AuthProvider } from './context/AuthProvider'
import { ToastProvider } from './context/ToastProvider'
import { AdvisorChatProvider } from './context/AdvisorChatProvider'
import Layout from './components/Layout'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Accounts = lazy(() => import('./pages/Accounts'))
const Expenses = lazy(() => import('./pages/Expenses'))
const Income = lazy(() => import('./pages/Income'))
const Chat = lazy(() => import('./pages/Chat'))
const History = lazy(() => import('./pages/History'))
const Settings = lazy(() => import('./pages/Settings'))

// A stale tab can request an old chunk after deployment. Keep the shell usable.
class PageBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return (
        <div role="alert">
          <p>This page couldn’t load.</p>
          <button type="button" onClick={() => window.location.reload()}>Reload page</button>
        </div>
      )
    }
    return this.props.children
  }
}

function Pages() {
  const { pathname } = useLocation()
  return (
    <PageBoundary key={pathname}>
      <Suspense fallback={<p role="status">Loading page…</p>}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/accounts" element={<Accounts />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/income" element={<Income />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/advisor" element={<Navigate to="/chat" replace />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Suspense>
    </PageBoundary>
  )
}

// The session is established server-side: the backend OAuth callback sets an
// HttpOnly cookie and redirects here. No token handling happens in the browser.

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AdvisorChatProvider>
            <Layout>
              <Pages />
            </Layout>
          </AdvisorChatProvider>
        </ToastProvider>
      </AuthProvider>
      <Analytics />
    </BrowserRouter>
  )
}
