import { counters, items, temples } from './seed'
import type { Counter, Item, Temple } from './types'

export const apiConfig = {
  failureRate: Number(import.meta.env.VITE_API_FAILURE_RATE ?? 0.1),
  minDelay: 200,
  maxDelay: 1000,
}

function respond<T>(work: () => T): Promise<T> {
  const { failureRate, minDelay, maxDelay } = apiConfig
  const delay = minDelay + Math.random() * (maxDelay - minDelay)

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < failureRate) {
        reject(new Error('The temple server did not respond.'))
      } else {
        resolve(structuredClone(work()))
      }
    }, delay)
  })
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
