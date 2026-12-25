import { useApiQuery } from './useApiQuery'

const EMPTY = []

export function useAccounts(includeInactive = false) {
  const url = `/api/accounts?include_inactive=${includeInactive ? 1 : 0}`
  const { data, loading, refetch } = useApiQuery(url, EMPTY)
  return { accounts: data, loading, refetch }
}
