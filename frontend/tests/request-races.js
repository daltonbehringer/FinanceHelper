import { createElement, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { useSnapshots } from '../src/hooks/useSnapshots'
import { useEvents } from '../src/hooks/useEvents'

// Simulate a transport that delivers JSON even after cancellation.
const requests = []
window.fetch = (url, { signal }) => new Promise(resolve => {
  requests.push({ url, signal, resolve })
})
window.requests = requests

function Probe() {
  const [alternate, setAlternate] = useState(false)
  const { snapshots, refetch, loading } = useSnapshots(alternate ? 2 : 1)
  const { events, loadMore, loadingMore } = useEvents({ all: alternate })
  return createElement('main', null,
    createElement('button', { onClick: () => setAlternate(v => !v) }, 'Switch'),
    createElement('button', { onClick: refetch }, 'Refresh'),
    createElement('button', { onClick: loadMore, disabled: loadingMore }, 'More'),
    createElement('output', null, JSON.stringify({ snapshots, events, loading, loadingMore })),
  )
}

createRoot(document.getElementById('root')).render(createElement(Probe))
