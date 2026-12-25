import { useApiQuery } from './useApiQuery'

/** Server-computed net-worth time series (assets/debts/net in cents, ascending). */
export function useNetWorth(accountId = null) {
  const url = accountId ? `/api/history/net-worth?account_id=${accountId}` : '/api/history/net-worth'
  const { data, loading } = useApiQuery(url, null)
  return { series: data?.series ?? [], loading }
}
