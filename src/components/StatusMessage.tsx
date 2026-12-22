import { Button } from './Button'

interface StatusMessageProps {
  role: 'alert' | 'status'
  title: string
  detail: string
  actionLabel: string
  onAction: () => void
}

export function StatusMessage({ role, title, detail, actionLabel, onAction }: StatusMessageProps) {
  return (
    <div className="card flex flex-col items-center gap-4 px-4 py-10 text-center">
      <div role={role}>
        <p className="text-lg font-semibold">{title}</p>
        <p className="mt-1 text-muted">{detail}</p>
      </div>
      <Button onClick={onAction}>{actionLabel}</Button>
    </div>
  )
}
