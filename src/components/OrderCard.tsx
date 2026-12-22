import { useState } from 'react'
import { flushSync } from 'react-dom'
import { cancelOrder } from '../api/mockApi'
import type { Order, OrderStatus } from '../api/types'
import { focusHeading } from '../utils/focus'
import { formatDate, formatItems, formatRupees } from '../utils/format'
import { Button } from './Button'
import { ConfirmDialog } from './ConfirmDialog'

interface OrderCardProps {
  order: Order
  onCancelled: (order: Order) => void
}

const statusClass: Record<OrderStatus, string> = {
  Placed: 'bg-accent text-ink',
  Collected: 'bg-success text-white',
  Cancelled: 'bg-line text-muted',
}

export function OrderCard({ order, onCancelled }: OrderCardProps) {
  const [isConfirming, setIsConfirming] = useState(false)

  async function cancel() {
    const updated = await cancelOrder(order.id)
    flushSync(() => onCancelled(updated))
  }

  function closeDialog() {
    setIsConfirming(false)
    if (order.status === 'Cancelled') focusHeading(`#${order.id}`)
  }

  return (
    <li className="card grid grid-cols-2 items-center gap-x-4 gap-y-2 p-4 lg:grid-cols-[1fr_1.2fr_2fr_5rem_6rem_6rem]">
      <div>
        <h2 id={order.id} className="font-semibold">
          {order.id}
        </h2>
        <p className="text-sm text-muted">{formatDate(order.collectionDate)}</p>
      </div>
      <div className="min-w-0 text-right lg:text-left">
        <p className="font-semibold break-words">{order.devoteeName}</p>
        <p className="text-sm text-muted">{order.phone}</p>
      </div>
      <p className="col-span-2 lg:col-span-1">{formatItems(order.items)}</p>
      <p className="font-bold text-primary">{formatRupees(order.total)}</p>
      <p aria-live="polite" className="text-right lg:text-left">
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${statusClass[order.status]}`}>
          {order.status}
        </span>
      </p>
      {order.status === 'Placed' && (
        <div className="col-span-2 grid lg:col-span-1">
          <Button
            variant="secondary"
            aria-label={`Cancel order ${order.id}`}
            onClick={() => setIsConfirming(true)}
          >
            Cancel
          </Button>
        </div>
      )}
      {isConfirming && (
        <ConfirmDialog
          title={`Cancel order ${order.id}?`}
          detail={`This cancels the order for ${order.devoteeName}. It can't be undone.`}
          confirmLabel="Yes, cancel order"
          dismissLabel="Keep order"
          onConfirm={cancel}
          onDismiss={closeDialog}
        />
      )}
    </li>
  )
}
