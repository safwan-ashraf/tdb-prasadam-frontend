import { Link } from 'react-router'
import { ItemsPage } from './pages/ItemsPage'

export function App() {
  return (
    <>
      <header className="border-b-4 border-accent bg-primary text-white">
        <div className="mx-auto flex max-w-6xl items-center px-4 py-2">
          <Link
            to="/"
            className="flex min-h-11 items-center text-lg font-semibold focus-visible:outline-white"
          >
            Prasadam pre-order
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <ItemsPage />
      </main>
    </>
  )
}
