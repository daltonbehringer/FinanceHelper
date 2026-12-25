import { createContext, useContext } from 'react'

export const AdvisorChatContext = createContext(null)

export function useAdvisorChatContext() {
  const ctx = useContext(AdvisorChatContext)
  if (!ctx) throw new Error('useAdvisorChatContext must be used within AdvisorChatProvider')
  return ctx
}
