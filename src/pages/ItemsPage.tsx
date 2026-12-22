import { useRef } from 'react'
import { Link, useSearchParams } from 'react-router'
import { getTemples } from '../api/mockApi'
import { AsyncContent } from '../components/AsyncContent'
import { CartPanel } from '../components/CartPanel'
import { Field } from '../components/Field'
import { ItemList } from '../components/ItemList'
import { Skeleton } from '../components/Skeleton'
import { useAsync } from '../hooks/useAsync'
import { useCart } from '../hooks/useCart'

export function ItemsPage() {
  const temples = useAsync(getTemples)
  const cart = useCart()
  const [params, setParams] = useSearchParams()
  const search = params.get('search') ?? ''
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

  function clearSearch() {
    saveInUrl('search', '')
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
                <Field label="Temple">
                  {(field) => (
                    <select
                      {...field}
                      value={temple.id}
                      onChange={(event) => saveInUrl('temple', event.target.value)}
                    >
                      {list.map(({ id, name, place }) => (
                        <option key={id} value={id}>
                          {name}, {place}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
                <Field label="Search prasadam">
                  {(field) => (
                    <input
                      {...field}
                      ref={searchInput}
                      type="search"
                      placeholder="For example, Aravana"
                      value={search}
                      onChange={(event) => saveInUrl('search', event.target.value)}
                    />
                  )}
                </Field>
              </div>
              <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
                <ItemList
                  key={temple.id}
                  templeId={temple.id}
                  search={search}
                  onClearSearch={clearSearch}
                />
                <CartPanel>
                  {cart.lines.length > 0 && (
                    <Link to="/checkout" className="btn btn-primary mt-4 w-full">
                      Continue to order
                    </Link>
                  )}
                </CartPanel>
              </div>
            </>
          )
        }}
      </AsyncContent>
    </>
  )
}
