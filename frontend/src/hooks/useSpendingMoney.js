import { useApiQuery } from './useApiQuery'

// Server-computed monthly spending-money summary (integer cents), the same
// figure the advisor cites — see backend/lib/budget.py. `summary.has_budget`
// is false until the user has budget lines (tile shows an em-dash then).
export function useSpendingMoney() {
  const url = '/api/budget/spending-money'
  const { data, loading, refetch } = useApiQuery(url, null)
  return { summary: data, loading, refetch }
}
