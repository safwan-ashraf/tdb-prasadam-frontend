import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { getTemples } from '../api/mockApi'
import { AsyncContent } from '../components/AsyncContent'
import { ItemList } from '../components/ItemList'
import { Skeleton } from '../components/Skeleton'
import { useAsync } from '../hooks/useAsync'

export function ItemsPage() {
  const temples = useAsync(getTemples)
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState(params.get('search') ?? '')
  const searchInput = useRef<HTMLInputElement>(null)

  function saveInUrl(name: string, value: string) {
    setParams(
      (current) => {
        current.set(name, value)
        return current
      },
      { replace: true },
    )
  }

  function changeSearch(value: string) {
    setSearch(value)
    saveInUrl('search', value)
  }

  function clearSearch() {
    changeSearch('')
    searchInput.current?.focus()
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Order temple prasadam</h1>
      <p className="mt-1 mb-6 text-muted">Pay in advance and collect at a temple counter.</p>
      <AsyncContent
        request={temples}
        name="temples"
        skeleton={<Skeleton count={1} className="h-20" />}
      >
        {(list) => {
          const temple = list.find(({ id }) => id === params.get('temple')) ?? list[0]
          if (!temple) return null

          return (
            <>
              <div className="card mb-6 grid gap-4 p-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="temple" className="label">
                    Temple
                  </label>
                  <select
                    id="temple"
                    className="input"
                    value={temple.id}
                    onChange={(event) => saveInUrl('temple', event.target.value)}
                  >
                    {list.map(({ id, name, place }) => (
                      <option key={id} value={id}>
                        {name}, {place}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="search" className="label">
                    Search prasadam
                  </label>
                  <input
                    ref={searchInput}
                    id="search"
                    type="search"
                    className="input"
                    placeholder="For example, Aravana"
                    value={search}
                    onChange={(event) => changeSearch(event.target.value)}
                  />
                </div>
              </div>
              <ItemList
                key={temple.id}
                templeId={temple.id}
                search={search}
                onClearSearch={clearSearch}
              />
            </>
          )
        }}
      </AsyncContent>
    </>
  )
}
