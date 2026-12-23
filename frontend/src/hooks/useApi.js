import { useCallback, useEffect, useRef, useState } from 'react'

// usage: const { data, loading, error, reload } = useApi((signal) => getListing(id, { signal }), [id])
export function useApi(fetcher, deps = [], { enabled = true } = {}) {
  const [reloadCount, setReloadCount] = useState(0)
  // same deps + same reload count = same request, so we know when to fetch again
  const key = JSON.stringify([deps, reloadCount])
  const [result, setResult] = useState({ key: null, data: null, error: null })

  // keep the latest fetcher without re-running the effect on every render
  const fetcherRef = useRef(fetcher)
  useEffect(() => {
    fetcherRef.current = fetcher
  })

  useEffect(() => {
    if (!enabled) return undefined

    const controller = new AbortController()
    fetcherRef.current(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ key, data, error: null })
      })
      .catch((error) => {
        if (controller.signal.aborted || error.name === 'AbortError') return
        setResult({ key, data: null, error })
      })

    // if deps change mid-request, cancel the old one so a slow response can't overwrite the new data
    return () => controller.abort()
  }, [key, enabled])

  const reload = useCallback(() => setReloadCount((count) => count + 1), [])

  // still loading until we have a result for the current key.
  // the old data stays visible meanwhile, so lists don't flash empty on page change
  const loading = enabled && result.key !== key

  return {
    data: enabled ? result.data : null,
    error: enabled && !loading ? result.error : null,
    loading,
    reload,
  }
}
