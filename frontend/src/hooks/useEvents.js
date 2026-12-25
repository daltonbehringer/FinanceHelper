import { useEffect, useMemo, useRef, useState } from 'react'
import { apiFetch } from '../lib/api'

async function fetchPage(all, cursor, signal) {
  const params = new URLSearchParams()
  if (all) params.set('all', 'true')
  if (cursor != null) params.set('cursor', cursor)
  const response = await apiFetch(`/api/events?${params}`, { signal })
  if (!response?.ok) throw new Error('Could not load events')
  return response.json()
}

// A filter change invalidates both the first page and any pending append.
export function useEvents({ all = false } = {}) {
  const filter = useMemo(() => ({ all }), [all])
  const [feed, setFeed] = useState(null)
  const pending = useRef(null)
  const current = feed?.filter === filter ? feed : null

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    fetchPage(filter.all, null, signal)
      .then(page => {
        if (!signal.aborted) {
          setFeed({ filter, events: page.events ?? [], cursor: page.next_cursor })
        }
      })
      .catch(() => {
        if (!signal.aborted) setFeed({ filter, events: [], cursor: null })
      })
    return () => {
      controller.abort()
      pending.current?.abort()
      pending.current = null
    }
  }, [filter])

  async function loadMore() {
    if (current?.cursor == null || pending.current) return
    const controller = new AbortController()
    pending.current = controller
    setFeed({ ...current, loadingMore: true })
    try {
      const page = await fetchPage(filter.all, current.cursor, controller.signal)
      if (!controller.signal.aborted) {
        setFeed({
          filter,
          events: [...current.events, ...(page.events ?? [])],
          cursor: page.next_cursor,
        })
      }
    } catch {
      // Keep the cursor available for retry.
      if (!controller.signal.aborted) setFeed(current)
    } finally {
      if (pending.current === controller) pending.current = null
    }
  }

  return {
    events: current?.events ?? [],
    loading: !current,
    loadingMore: current?.loadingMore ?? false,
    hasMore: current?.cursor != null,
    loadMore,
  }
}
