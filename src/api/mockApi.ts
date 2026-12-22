import { counters, items, orders, temples } from './seed'
import type {
  Counter,
  Item,
  Order,
  OrderPage,
  OrderQuery,
  OrderRequest,
  Temple,
} from './types'

export const apiConfig = {
  failureRate: Number(import.meta.env.VITE_API_FAILURE_RATE ?? 0.1),
  minDelay: 200,
  maxDelay: 1000,
}

const PAGE_SIZE = 10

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
      status: 'Placed',
    }
    orders.push(order)
    return order
  })
}

export function getOrders({ status, date, phone, page }: OrderQuery): Promise<OrderPage> {
  return respond(() => {
    const digits = phone.replace(/^\s*\+91/, '').replace(/\D/g, '')
    const matches = orders
      .filter(
        (order) =>
          (!status || order.status === status) &&
          (!date || order.collectionDate === date) &&
          order.phone.includes(digits),
      )
      .sort(
        (a, b) => b.collectionDate.localeCompare(a.collectionDate) || b.id.localeCompare(a.id),
      )
    const totalPages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE))
    const currentPage = Math.min(page, totalPages)

    return {
      orders: matches.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
      page: currentPage,
      totalPages,
      totalCount: matches.length,
    }
  })
}

export function cancelOrder(orderId: string): Promise<Order> {
  return respond(() => {
    const order = orders.find(({ id }) => id === orderId)
    if (order?.status !== 'Placed') throw new Error('Only placed orders can be cancelled.')

    order.status = 'Cancelled'
    return order
  })
}
