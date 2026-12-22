import { useEffect, useId, useRef } from 'react'
import { useAction } from '../hooks/useAction'
import { Button } from './Button'

interface ConfirmDialogProps {
  title: string
  detail: string
  confirmLabel: string
  dismissLabel: string
  onConfirm: () => void | Promise<void>
  onDismiss: () => void
}

export function ConfirmDialog({
  title,
  detail,
  confirmLabel,
  dismissLabel,
  onConfirm,
  onDismiss,
}: ConfirmDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const detailId = useId()
  const { run, isRunning, error } = useAction(async () => {
    await onConfirm()
    dialog.current?.close()
  })

  useEffect(() => dialog.current?.showModal(), [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-describedby={detailId}
      onCancel={(event) => isRunning && event.preventDefault()}
      onClose={onDismiss}
      className="card m-auto w-[calc(100%-2rem)] max-w-md p-6 text-ink backdrop:bg-ink/60"
    >
      <h2 id={titleId} className="text-xl font-bold">
        {title}
      </h2>
      <p id={detailId} className="mt-2 text-muted">
        {detail}
      </p>
      {error && (
        <p role="alert" className="mt-3 font-medium text-danger">
          {error} Please try again.
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="secondary" disabled={isRunning} onClick={() => dialog.current?.close()}>
          {dismissLabel}
        </Button>
        <Button disabled={isRunning} onClick={run}>
          {isRunning ? 'Please wait…' : confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
