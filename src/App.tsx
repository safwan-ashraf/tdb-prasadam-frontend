import { Link, Navigate, Route, Routes } from 'react-router'
import { CartProvider, useCart } from './hooks/useCart'
import { CheckoutPage } from './pages/CheckoutPage'
import { ConfirmationPage } from './pages/ConfirmationPage'
import { ItemsPage } from './pages/ItemsPage'
import { OrdersPage } from './pages/OrdersPage'

const linkClass = 'flex min-h-11 items-center font-semibold focus-visible:outline-white'

export function App() {
  return (
    <CartProvider>
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Routes>
          <Route path="/" element={<ItemsPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/confirmation" element={<ConfirmationPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </CartProvider>
  )
}

function Header() {
  const { count } = useCart()

  return (
    <header className="border-b-4 border-accent bg-primary text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2">
        <Link to="/" className={`${linkClass} text-lg`}>
          Prasadam pre-order
        </Link>
        <nav aria-label="Main" className="flex gap-4">
          <Link to="/orders" className={linkClass}>
            Orders
          </Link>
          <Link to="/checkout" className={linkClass}>
            Cart ({count})
          </Link>
        </nav>
      </div>
    </header>
  )
}
