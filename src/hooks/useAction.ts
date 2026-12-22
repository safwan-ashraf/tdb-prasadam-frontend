import { useRef, useState } from 'react'

export function useAction<T>(action: (input: T) => Promise<void>) {
  const running = useRef(false)
  const [isRunning, setIsRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function run(input: T) {
    if (running.current) return
    running.current = true
    setIsRunning(true)
    setError(null)

    try {
      await action(input)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Something went wrong.')
    } finally {
      running.current = false
      setIsRunning(false)
    }
  }

  return { run, isRunning, error }
}
