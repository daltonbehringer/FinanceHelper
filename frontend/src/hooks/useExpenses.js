import { useApiQuery } from './useApiQuery'

const EMPTY = []

export function useExpenses(includeInactive = false) {
  const url = `/api/expenses?include_inactive=${includeInactive ? 1 : 0}`
  const { data, loading, refetch } = useApiQuery(url, EMPTY)
  return { expenses: data, loading, refetch }
}
