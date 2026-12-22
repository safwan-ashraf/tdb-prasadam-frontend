import { todayInIndia } from '../utils/format'
import type { Counter, Item, Order, OrderStatus, Temple } from './types'

export const temples: Temple[] = [
  { id: 'sabarimala', name: 'Sabarimala Sree Dharma Sastha Temple', place: 'Pathanamthitta' },
  { id: 'ambalappuzha', name: 'Ambalappuzha Sree Krishna Temple', place: 'Alappuzha' },
]

export const counters: Counter[] = [
  { id: 'sc1', templeId: 'sabarimala', name: 'Sannidhanam Counter' },
  { id: 'sc2', templeId: 'sabarimala', name: 'Pamba Counter' },
  { id: 'sc3', templeId: 'sabarimala', name: 'Nilakkal Counter' },
  { id: 'ac1', templeId: 'ambalappuzha', name: 'East Gate Counter' },
  { id: 'ac2', templeId: 'ambalappuzha', name: 'West Gate Counter' },
]

export const items: Item[] = [
  { id: 's1', templeId: 'sabarimala', name: 'Aravana', description: 'Rice and jaggery payasam in a sealed tin', price: 100, active: true },
  { id: 's2', templeId: 'sabarimala', name: 'Appam', description: 'Sweet fried rice cakes', price: 50, active: true },
  { id: 's3', templeId: 'sabarimala', name: 'Unniyappam', description: 'Small banana and jaggery fritters', price: 60, active: true },
  { id: 's4', templeId: 'sabarimala', name: 'Panchamritham', description: 'Banana, honey, ghee, jaggery and dates', price: 125, active: true },
  { id: 's5', templeId: 'sabarimala', name: 'Vella Payasam', description: 'Jaggery payasam with coconut', price: 80, active: true },
  { id: 's6', templeId: 'sabarimala', name: 'Modakam', description: 'Steamed dumplings with a coconut filling', price: 40, active: true },
  { id: 's7', templeId: 'sabarimala', name: 'Aval', description: 'Beaten rice with jaggery and coconut', price: 30, active: true },
  { id: 's8', templeId: 'sabarimala', name: 'Neyyappam', description: 'Rice cakes fried in ghee', price: 70, active: false },
  { id: 'a1', templeId: 'ambalappuzha', name: 'Palpayasam', description: 'Slow-cooked rice and milk payasam', price: 160, active: true },
  { id: 'a2', templeId: 'ambalappuzha', name: 'Aravana', description: 'Rice and jaggery payasam in a sealed tin', price: 90, active: true },
  { id: 'a3', templeId: 'ambalappuzha', name: 'Appam', description: 'Sweet fried rice cakes', price: 45, active: true },
  { id: 'a4', templeId: 'ambalappuzha', name: 'Thrimadhuram', description: 'Banana, honey and rock sugar', price: 35, active: true },
  { id: 'a5', templeId: 'ambalappuzha', name: 'Ada', description: 'Steamed rice parcels with jaggery', price: 40, active: true },
  { id: 'a6', templeId: 'ambalappuzha', name: 'Unniyappam', description: 'Small banana and jaggery fritters', price: 55, active: true },
  { id: 'a7', templeId: 'ambalappuzha', name: 'Butter Offering', description: 'Fresh butter with rock sugar', price: 75, active: true },
  { id: 'a8', templeId: 'ambalappuzha', name: 'Ney Payasam', description: 'Rich ghee and jaggery payasam', price: 140, active: false },
]

const DAY = 24 * 60 * 60 * 1000
const devotees = ['Lakshmi Nair', 'Arjun Menon', 'Meera Pillai', 'Suresh Kumar', 'Anjali Varma', 'Rahul Das', 'Divya Krishnan']

function pick<T>(list: T[], index: number): T {
  return list[index % list.length] as T
}

function seedStatus(index: number, dayOffset: number): OrderStatus {
  if (index % 7 === 0) return 'Cancelled'
  return dayOffset < 0 ? 'Collected' : 'Placed'
}

function seedOrder(index: number): Order {
  const temple = pick(temples, index)
  const templeItems = items.filter((item) => item.active && item.templeId === temple.id)
  const templeCounters = counters.filter((counter) => counter.templeId === temple.id)
  const dayOffset = (index % 10) - 4
  const lines = [
    { item: pick(templeItems, index), quantity: (index % 3) + 1 },
    { item: pick(templeItems, index + 2), quantity: 1 },
  ]

  return {
    id: `TDB-${1001 + index}`,
    counterName: pick(templeCounters, index).name,
    devoteeName: pick(devotees, index),
    phone: `9000000${100 + index}`,
    collectionDate: new Date(Date.parse(todayInIndia()) + dayOffset * DAY)
      .toISOString()
      .slice(0, 10),
    items: lines.map(({ item, quantity }) => ({ name: item.name, quantity })),
    total: lines.reduce((sum, { item, quantity }) => sum + item.price * quantity, 0),
    status: seedStatus(index, dayOffset),
  }
}

export const orders: Order[] = Array.from({ length: 50 }, (_, index) => seedOrder(index))
