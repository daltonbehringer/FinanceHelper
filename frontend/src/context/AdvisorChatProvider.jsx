import { useCallback, useRef } from 'react'
import { AdvisorChatContext } from './AdvisorChatContext'
import { useAuth } from './AuthContext'
import { useAdvisorChat } from '../hooks/useAdvisorChat'

// One temporary conversation shared by the advisor entry points. It survives
// navigation for up to 24 hours. Pages register refresh callbacks so confirmed
// financial changes refresh their data even when the conversation has expired.
export function AdvisorChatProvider({ children }) {
  const { user } = useAuth()
  const subscribers = useRef(new Set())

  const notifyWrite = useCallback(() => {
    subscribers.current.forEach((fn) => {
      try { fn() } catch { /* a subscriber error must not block the others */ }
    })
  }, [])

  const registerRefresh = useCallback((fn) => {
    subscribers.current.add(fn)
    return () => subscribers.current.delete(fn)
  }, [])

  const chat = useAdvisorChat({
    userId: user?.id ?? user?.email,
    onUpdate: notifyWrite,
    onExpenseUpdate: notifyWrite,
  })

  return (
    <AdvisorChatContext.Provider value={{ ...chat, registerRefresh }}>
      {children}
    </AdvisorChatContext.Provider>
  )
}
