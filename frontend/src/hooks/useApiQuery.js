import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiFetch } from '../lib/api'

// Give every request its own identity, including A -> B -> A transitions.
// Derive loading from the last settled request instead of resetting it in an effect.
export function useApiQuery(url, fallback) {
  const [revision, setRevision] = useState(0)
  const refetch = useCallback(() => setRevision(n => n + 1), [])
  const request = useMemo(() => ({ url, revision }), [url, revision])
  const [result, setResult] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    async function load() {
      try {
        const response = await apiFetch(request.url, { signal })
        const data = response?.ok ? await response.json() : null
        if (!signal.aborted) setResult({ request, data })
      } catch {
        if (signal.aborted) return
        // A network failure may retain a previous result only for the same URL.
        setResult(prev => ({
          request,
          data: prev?.request.url === request.url ? prev.data : null,
        }))
      }
    }
    load()
    return () => controller.abort()
  }, [request])

  return {
    data: result?.request.url === url ? result.data ?? fallback : fallback,
    loading: result?.request !== request,
    refetch,
  }
}
