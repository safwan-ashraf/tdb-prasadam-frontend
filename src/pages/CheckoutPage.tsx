import { useCallback } from 'react'
import { Link, useNavigate } from 'react-router'
import { getCounters } from '../api/mockApi'
import { AsyncContent } from '../components/AsyncContent'
import { CartPanel } from '../components/CartPanel'
import { OrderForm } from '../components/OrderForm'
import { Skeleton } from '../components/Skeleton'
import { StatusMessage } from '../components/StatusMessage'
import { useAsync } from '../hooks/useAsync'
import { useCart } from '../hooks/useCart'

export function CheckoutPage() {
  const { templeId } = useCart()
  const navigate = useNavigate()

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Your order</h1>
      {templeId ? (
        <Checkout templeId={templeId} />
      ) : (
        <StatusMessage
          role="status"
          title="Your cart is empty"
          detail="Add some prasadam before you place an order."
          actionLabel="Browse prasadam"
          onAction={() => navigate('/')}
        />
      )}
    </>
  )
}

function Checkout({ templeId }: { templeId: string }) {
  const counters = useAsync(useCallback(() => getCounters(templeId), [templeId]))

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <CartPanel>
        <Link to={`/?temple=${templeId}`} className="btn btn-secondary mt-4 w-full">
          Add more prasadam
        </Link>
      </CartPanel>
      <AsyncContent
        request={counters}
        name="collection counters"
        skeleton={<Skeleton count={1} className="h-96" />}
      >
        {(list) => <OrderForm counters={list} />}
      </AsyncContent>
    </div>
  )
}
