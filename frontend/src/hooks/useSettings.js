import { useApiQuery } from './useApiQuery'

const EMPTY = { min_checking: 0 }

export function useSettings() {
  const url = '/api/settings'
  const { data, loading, refetch } = useApiQuery(url, EMPTY)
  return { settings: data, loading, refetch }
}
