import { useApiQuery } from './useApiQuery'

const EMPTY = []

export function useSnapshots(accountId = null) {
  const url = accountId ? `/api/snapshots?account_id=${accountId}` : '/api/snapshots'
  const { data, loading, refetch } = useApiQuery(url, EMPTY)
  return { snapshots: data, loading, refetch }
}
