import { Link, Navigate, useLocation } from 'react-router'
import type { Order } from '../api/types'
import { formatDate, formatRupees } from '../utils/format'

export function ConfirmationPage() {
  const order = useLocation().state as Order | null

  if (!order) return <Navigate to="/" replace />

  const details = [
    ['Order number', order.id],
    ['Collection counter', order.counterName],
    ['Collection date', formatDate(order.collectionDate)],
    ['Name', order.devoteeName],
    ['Items', order.items.map(({ name, quantity }) => `${quantity} × ${name}`).join(', ')],
    ['Total', formatRupees(order.total)],
  ]

  return (
    <section className="card mx-auto max-w-xl p-6">
      <span
        aria-hidden="true"
        className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-accent text-3xl font-bold text-primary-dark"
      >
        ✓
      </span>
      <h1 className="text-center text-2xl font-bold">Order placed</h1>
      <p className="mt-1 text-center text-muted">Show your order number at the counter.</p>
      <dl className="mt-6 divide-y divide-line">
        {details.map(([term, value]) => (
          <div key={term} className="flex justify-between gap-4 py-3">
            <dt className="text-muted">{term}</dt>
            <dd className="text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <Link to="/" className="btn btn-primary mt-6 w-full">
        Order more prasadam
      </Link>
    </section>
  )
}
