import { useApiQuery } from './useApiQuery'

const EMPTY = []

// Editable budget lines (integer cents). `origin` is 'llm_estimate' or 'user'.
export function useBudgetLines() {
  const url = '/api/budget/lines'
  const { data, loading, refetch } = useApiQuery(url, EMPTY)
  return { lines: data, loading, refetch }
}
