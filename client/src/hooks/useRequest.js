import { useCallback, useEffect, useState } from 'react'

// Calls load(argument) on mount, when the argument or version changes and after reload().
// `load` must be a stable function, such as one from services/api.js.
// Earlier data stays in place while a new request runs.
export function useRequest(load, argument, version = 0) {
  const [state, setState] = useState({ data: null, error: '' })
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let stale = false
    load(argument).then(
      (data) => !stale && setState({ data, error: '' }),
      (error) => !stale && setState((previous) => ({ ...previous, error: error.message })),
    )
    return () => {
      stale = true
    }
  }, [load, argument, version, reloadCount])

  const reload = useCallback(() => setReloadCount((count) => count + 1), [])

  return { ...state, reload }
}
