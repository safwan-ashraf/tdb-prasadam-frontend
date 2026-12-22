import { useEffect, useId, useRef } from 'react'
import { Button } from './Button'

interface ConfirmDialogProps {
  title: string
  detail: string
  confirmLabel: string
  dismissLabel: string
  onConfirm: () => void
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

  useEffect(() => dialog.current?.showModal(), [])

  function confirm() {
    onConfirm()
    dialog.current?.close()
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-describedby={detailId}
      onClose={onDismiss}
      className="card m-auto w-[calc(100%-2rem)] max-w-md p-6 text-ink backdrop:bg-ink/60"
    >
      <h2 id={titleId} className="text-xl font-bold">
        {title}
      </h2>
      <p id={detailId} className="mt-2 text-muted">
        {detail}
      </p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="secondary" onClick={() => dialog.current?.close()}>
          {dismissLabel}
        </Button>
        <Button onClick={confirm}>{confirmLabel}</Button>
      </div>
    </dialog>
  )
}
