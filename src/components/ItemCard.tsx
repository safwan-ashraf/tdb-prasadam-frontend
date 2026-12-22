import type { Item } from '../api/types'
import { formatRupees } from '../utils/format'
import { Button } from './Button'

interface ItemCardProps {
  item: Item
  canAdd: boolean
  onAdd: () => void
}

export function ItemCard({ item, canAdd, onAdd }: ItemCardProps) {
  return (
    <li className="card flex items-center gap-4 p-4">
      <span
        aria-hidden="true"
        className="flex size-14 shrink-0 items-center justify-center rounded-full bg-accent text-2xl font-bold text-primary-dark"
      >
        {item.name.charAt(0)}
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-semibold">{item.name}</h2>
        <p className="text-sm text-muted">{item.description}</p>
        <p className="mt-1 font-bold text-primary">{formatRupees(item.price)}</p>
      </div>
      <Button aria-label={`Add ${item.name} to cart`} aria-disabled={!canAdd} onClick={onAdd}>
        Add
      </Button>
    </li>
  )
}
