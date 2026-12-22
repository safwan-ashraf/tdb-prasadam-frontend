import { useCallback, useState } from 'react'
import { getItems } from '../api/mockApi'
import type { Item } from '../api/types'
import { useAsync } from '../hooks/useAsync'
import { MAX_QUANTITY, useCart } from '../hooks/useCart'
import { AsyncContent } from './AsyncContent'
import { ConfirmDialog } from './ConfirmDialog'
import { ItemCard } from './ItemCard'
import { Skeleton } from './Skeleton'
import { StatusMessage } from './StatusMessage'

interface ItemListProps {
  templeId: string
  search: string
  onClearSearch: () => void
}

const gridClass = 'grid gap-4 md:grid-cols-2'

export function ItemList({ templeId, search, onClearSearch }: ItemListProps) {
  const request = useAsync(useCallback(() => getItems(templeId), [templeId]))
  const cart = useCart()
  const [replacement, setReplacement] = useState<Item | null>(null)
  const searchText = search.trim().toLowerCase()

  function addToCart(item: Item) {
    if (cart.templeId && cart.templeId !== item.templeId) {
      setReplacement(item)
    } else {
      cart.add(item)
    }
  }

  function quantityInCart(item: Item) {
    return cart.lines.find((line) => line.itemId === item.id)?.quantity ?? 0
  }

  return (
    <AsyncContent
      request={request}
      name="prasadam items"
      skeleton={
        <div className={gridClass}>
          <Skeleton count={6} className="h-28" />
        </div>
      }
    >
      {(items) => {
        const offered = items.filter((item) => item.active)
        const matches = offered.filter((item) => item.name.toLowerCase().includes(searchText))

        if (offered.length === 0) {
          return (
            <StatusMessage
              role="status"
              title="No prasadam available"
              detail="This temple has nothing to pre-order right now."
              actionLabel="Check again"
              onAction={request.retry}
            />
          )
        }

        if (matches.length === 0) {
          return (
            <StatusMessage
              role="status"
              title="No prasadam found"
              detail={`Nothing matches "${search.trim()}".`}
              actionLabel="Clear search"
              onAction={onClearSearch}
            />
          )
        }

        return (
          <>
            <ul className={gridClass}>
              {matches.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  canAdd={quantityInCart(item) < MAX_QUANTITY}
                  onAdd={() => addToCart(item)}
                />
              ))}
            </ul>
            {replacement && (
              <ConfirmDialog
                title="Start a new cart?"
                detail="Your cart has prasadam from another temple. Adding this item will empty it first."
                confirmLabel="Start new cart"
                dismissLabel="Keep my cart"
                onConfirm={() => cart.add(replacement)}
                onDismiss={() => setReplacement(null)}
              />
            )}
          </>
        )
      }}
    </AsyncContent>
  )
}
