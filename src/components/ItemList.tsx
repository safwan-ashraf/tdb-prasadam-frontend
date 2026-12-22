import { useCallback } from 'react'
import { getItems } from '../api/mockApi'
import { useAsync } from '../hooks/useAsync'
import { AsyncContent } from './AsyncContent'
import { ItemCard } from './ItemCard'
import { Skeleton } from './Skeleton'
import { StatusMessage } from './StatusMessage'

interface ItemListProps {
  templeId: string
  search: string
  onClearSearch: () => void
}

const gridClass = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3'

export function ItemList({ templeId, search, onClearSearch }: ItemListProps) {
  const request = useAsync(useCallback(() => getItems(templeId), [templeId]))
  const searchText = search.trim().toLowerCase()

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
          <ul className={gridClass}>
            {matches.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </ul>
        )
      }}
    </AsyncContent>
  )
}
