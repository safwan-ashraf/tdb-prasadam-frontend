import { useCallback, useState } from 'react'
import { getOrders } from '../api/mockApi'
import { orderStatuses, type Order } from '../api/types'
import { AsyncContent } from '../components/AsyncContent'
import { Button } from '../components/Button'
import { Field } from '../components/Field'
import { OrderCard } from '../components/OrderCard'
import { Skeleton } from '../components/Skeleton'
import { StatusMessage } from '../components/StatusMessage'
import { useAsync } from '../hooks/useAsync'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useUrlParams } from '../hooks/useUrlParams'
import { focusHeading } from '../utils/focus'

const SEARCH_DELAY = 300

export function OrdersPage() {
  const { params, saveParams } = useUrlParams()
  const [cancelled, setCancelled] = useState<Record<string, Order>>({})
  const status = orderStatuses.find((name) => name === params.get('status')) ?? ''
  const dateParam = params.get('date') ?? ''
  const date = /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : ''
  const phone = params.get('phone') ?? ''
  const searchedPhone = useDebouncedValue(phone, SEARCH_DELAY)
  const pageParam = Number(params.get('page'))
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1

  const request = useAsync(
    useCallback(
      () => getOrders({ status, date, phone: searchedPhone, page }),
      [status, date, searchedPhone, page],
    ),
  )

  function filterBy(change: Record<string, string>) {
    saveParams({ ...change, page: '' })
  }

  function goToPage(target: number) {
    saveParams({ page: String(target) })
    focusHeading()
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Orders</h1>
      <p className="mt-1 mb-6 text-muted">Look up an order when a devotee comes to collect.</p>
      <div className="card mb-6 grid gap-4 p-4 sm:grid-cols-3">
        <Field label="Phone number">
          {(field) => (
            <input
              {...field}
              type="search"
              inputMode="tel"
              placeholder="Any part of the number"
              value={phone}
              onChange={(event) => filterBy({ phone: event.target.value })}
            />
          )}
        </Field>
        <Field label="Collection date">
          {(field) => (
            <input
              {...field}
              type="date"
              value={date}
              onChange={(event) => filterBy({ date: event.target.value })}
            />
          )}
        </Field>
        <Field label="Status">
          {(field) => (
            <select
              {...field}
              value={status}
              onChange={(event) => filterBy({ status: event.target.value })}
            >
              <option value="">All statuses</option>
              {orderStatuses.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          )}
        </Field>
      </div>
      <AsyncContent
        request={request}
        name="orders"
        skeleton={
          <div className="grid gap-3">
            <Skeleton count={5} className="h-20" />
          </div>
        }
      >
        {(result) =>
          result.totalCount === 0 ? (
            <StatusMessage
              role="status"
              title="No orders found"
              detail="No orders match these filters."
              actionLabel="Clear filters"
              onAction={() => filterBy({ phone: '', date: '', status: '' })}
            />
          ) : (
            <>
              <ul className="grid gap-3">
                {result.orders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={cancelled[order.id] ?? order}
                    onCancelled={(updated) =>
                      setCancelled((current) => ({ ...current, [updated.id]: updated }))
                    }
                  />
                ))}
              </ul>
              <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-4">
                <Button
                  variant="secondary"
                  disabled={result.page === 1}
                  onClick={() => goToPage(result.page - 1)}
                >
                  Previous
                </Button>
                <p className="text-center">
                  Page {result.page} of {result.totalPages}
                  <span className="block text-sm text-muted">
                    {result.totalCount === 1 ? '1 order' : `${result.totalCount} orders`}
                  </span>
                </p>
                <Button
                  variant="secondary"
                  disabled={result.page === result.totalPages}
                  onClick={() => goToPage(result.page + 1)}
                >
                  Next
                </Button>
              </nav>
            </>
          )
        }
      </AsyncContent>
    </>
  )
}
