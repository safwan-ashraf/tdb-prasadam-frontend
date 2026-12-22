import type { ReactNode } from 'react'
import type { AsyncRequest } from '../hooks/useAsync'
import { focusHeading } from '../utils/focus'
import { StatusMessage } from './StatusMessage'

interface AsyncContentProps<T> {
  request: AsyncRequest<T>
  name: string
  skeleton: ReactNode
  children: (data: T) => ReactNode
}

export function AsyncContent<T>({ request, name, skeleton, children }: AsyncContentProps<T>) {
  function tryAgain() {
    request.retry()
    focusHeading()
  }

  if (request.status === 'loading') {
    return (
      <div role="status">
        <span className="sr-only">Loading {name}</span>
        {skeleton}
      </div>
    )
  }

  if (request.status === 'error') {
    return (
      <StatusMessage
        role="alert"
        title={`We couldn't load the ${name}`}
        detail="The temple server did not respond. Please try again."
        actionLabel="Try again"
        onAction={tryAgain}
      />
    )
  }

  return children(request.data)
}
