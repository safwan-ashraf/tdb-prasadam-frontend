import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Item } from '../api/types'
import { readJson, writeJson } from '../utils/storage'

interface CartLine {
  itemId: string
  templeId: string
  name: string
  price: number
  quantity: number
}

interface Cart {
  lines: CartLine[]
  templeId: string | undefined
  count: number
  total: number
  add: (item: Item) => void
  setQuantity: (itemId: string, quantity: number) => void
  remove: (itemId: string) => void
  clear: () => void
}

export const MAX_QUANTITY = 10
const STORAGE_KEY = 'prasadam-cart'
const CartContext = createContext<Cart | null>(null)

function isCartLine(value: unknown): value is CartLine {
  if (typeof value !== 'object' || value === null) return false
  const line = value as Partial<CartLine>

  return (
    typeof line.itemId === 'string' &&
    typeof line.templeId === 'string' &&
    typeof line.name === 'string' &&
    typeof line.price === 'number' &&
    Number.isInteger(line.quantity) &&
    Number(line.quantity) >= 1 &&
    Number(line.quantity) <= MAX_QUANTITY
  )
}

function readCart(): CartLine[] {
  const saved = readJson(localStorage, STORAGE_KEY)
  return Array.isArray(saved) && saved.every(isCartLine) ? saved : []
}

function addLine(lines: CartLine[], { id, templeId, name, price }: Item): CartLine[] {
  const sameTemple = lines.filter((line) => line.templeId === templeId)

  if (sameTemple.some((line) => line.itemId === id)) {
    return sameTemple.map((line) =>
      line.itemId === id
        ? { ...line, quantity: Math.min(line.quantity + 1, MAX_QUANTITY) }
        : line,
    )
  }

  return [...sameTemple, { itemId: id, templeId, name, price, quantity: 1 }]
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState(readCart)

  useEffect(() => writeJson(localStorage, STORAGE_KEY, lines), [lines])

  const cart: Cart = {
    lines,
    templeId: lines[0]?.templeId,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    total: lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
    add: (item) => setLines((current) => addLine(current, item)),
    setQuantity: (itemId, quantity) =>
      setLines((current) =>
        current.map((line) =>
          line.itemId === itemId
            ? { ...line, quantity: Math.min(Math.max(quantity, 1), MAX_QUANTITY) }
            : line,
        ),
      ),
    remove: (itemId) =>
      setLines((current) => current.filter((line) => line.itemId !== itemId)),
    clear: () => setLines([]),
  }

  return <CartContext value={cart}>{children}</CartContext>
}

export function useCart(): Cart {
  const cart = useContext(CartContext)
  if (!cart) throw new Error('useCart must be used inside CartProvider')
  return cart
}
