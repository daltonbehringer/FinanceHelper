import { useApiQuery } from './useApiQuery'

const EMPTY = []

export function useIncome(includeInactive = false) {
  const url = `/api/income?include_inactive=${includeInactive ? 1 : 0}`
  const { data, loading, refetch } = useApiQuery(url, EMPTY)
  return { income: data, loading, refetch }
}
