import type { ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { MAX_QUANTITY, useCart } from '../hooks/useCart'
import { focusHeading } from '../utils/focus'
import { formatRupees } from '../utils/format'
import { Button } from './Button'

export function CartPanel({ children }: { children: ReactNode }) {
  const cart = useCart()

  function remove(itemId: string) {
    flushSync(() => cart.remove(itemId))
    focusHeading('#cart-heading')
  }

  return (
    <section aria-labelledby="cart-heading" className="card p-4">
      <h2 id="cart-heading" className="text-xl font-bold">
        Your cart
      </h2>
      {cart.lines.length === 0 ? (
        <p className="mt-2 text-muted">Your cart is empty. Add some prasadam to begin.</p>
      ) : (
        <>
          <ul className="mt-2 divide-y divide-line">
            {cart.lines.map(({ itemId, name, price, quantity }) => (
              <li key={itemId} className="py-3">
                <div className="flex justify-between gap-4">
                  <div>
                    <h3 className="font-semibold">{name}</h3>
                    <p className="text-sm text-muted">{formatRupees(price)} each</p>
                  </div>
                  <p className="font-semibold">{formatRupees(price * quantity)}</p>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <Button
                    variant="secondary"
                    aria-label={`Decrease ${name}`}
                    aria-disabled={quantity === 1}
                    onClick={() => cart.setQuantity(itemId, quantity - 1)}
                  >
                    −
                  </Button>
                  <span className="w-8 text-center font-semibold">{quantity}</span>
                  <Button
                    variant="secondary"
                    aria-label={`Increase ${name}`}
                    aria-disabled={quantity === MAX_QUANTITY}
                    onClick={() => cart.setQuantity(itemId, quantity + 1)}
                  >
                    +
                  </Button>
                  <span className="ml-auto">
                    <Button
                      variant="secondary"
                      aria-label={`Remove ${name}`}
                      onClick={() => remove(itemId)}
                    >
                      Remove
                    </Button>
                  </span>
                </div>
                {quantity === MAX_QUANTITY && (
                  <p className="mt-2 text-sm text-muted">
                    You can order up to {MAX_QUANTITY} of each item.
                  </p>
                )}
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t border-line pt-3 text-lg font-bold">
            <span>Total</span>
            <span>{formatRupees(cart.total)}</span>
          </p>
        </>
      )}
      {children}
    </section>
  )
}
