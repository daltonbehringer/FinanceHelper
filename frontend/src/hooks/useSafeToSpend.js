import { useApiQuery } from './useApiQuery'

/** Server-computed safe-to-spend summary (integer cents) — the same figure the
 *  AI advisor states, so the dashboard tile can't drift from it. */
export function useSafeToSpend() {
  const url = '/api/dashboard/safe-to-spend'
  const { data, loading, refetch } = useApiQuery(url, null)
  return { summary: data, loading, refetch }
}
