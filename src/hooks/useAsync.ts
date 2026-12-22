import { useCallback, useEffect, useState } from 'react'

type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; data: T }

export type AsyncRequest<T> = AsyncState<T> & { retry: () => void }

export function useAsync<T>(load: () => Promise<T>): AsyncRequest<T> {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let isLatest = true
    setState({ status: 'loading' })

    load().then(
      (data) => isLatest && setState({ status: 'success', data }),
      () => isLatest && setState({ status: 'error' }),
    )

    return () => {
      isLatest = false
    }
  }, [load, attempt])

  const retry = useCallback(() => setAttempt((current) => current + 1), [])

  return { ...state, retry }
}
