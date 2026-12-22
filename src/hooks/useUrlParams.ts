import { useSearchParams } from 'react-router'

export function useUrlParams() {
  const [params, setParams] = useSearchParams()

  function saveParams(changes: Record<string, string>) {
    setParams(
      (current) => {
        for (const [name, value] of Object.entries(changes)) {
          if (value) current.set(name, value)
          else current.delete(name)
        }
        return current
      },
      { replace: true },
    )
  }

  return { params, saveParams }
}
