import { counters, items, temples } from './seed'
import type { Counter, Item, Order, OrderRequest, Temple } from './types'

export const apiConfig = {
  failureRate: Number(import.meta.env.VITE_API_FAILURE_RATE ?? 0.1),
  minDelay: 200,
  maxDelay: 1000,
}

const orders: Order[] = []

async function respond<T>(work: () => T): Promise<T> {
  const { failureRate, minDelay, maxDelay } = apiConfig
  const delay = minDelay + Math.random() * (maxDelay - minDelay)
  await new Promise((resolve) => setTimeout(resolve, delay))

  if (Math.random() < failureRate) {
    throw new Error('The temple server did not respond.')
  }
  return structuredClone(work())
}

export function getTemples(): Promise<Temple[]> {
  return respond(() => temples)
}

export function getItems(templeId: string): Promise<Item[]> {
  return respond(() => items.filter((item) => item.templeId === templeId))
}

export function getCounters(templeId: string): Promise<Counter[]> {
  return respond(() => counters.filter((counter) => counter.templeId === templeId))
}

export function createOrder(request: OrderRequest): Promise<Order> {
  return respond(() => {
    const { templeId, counterId, devoteeName, phone, collectionDate, lines } = request
    const counter = counters.find(({ id }) => id === counterId)
    if (!counter) throw new Error('This collection counter is not available.')

    const ordered = lines.map(({ itemId, quantity }) => {
      const item = items.find(({ id }) => id === itemId)
      if (!item?.active || item.templeId !== templeId) {
        throw new Error('An item in your cart is no longer available.')
      }
      return { name: item.name, price: item.price, quantity }
    })

    const order: Order = {
      id: `TDB-${1001 + orders.length}`,
      counterName: counter.name,
      devoteeName,
      phone,
      collectionDate,
      items: ordered.map(({ name, quantity }) => ({ name, quantity })),
      total: ordered.reduce((sum, { price, quantity }) => sum + price * quantity, 0),
    }
    orders.push(order)
    return order
  })
}
