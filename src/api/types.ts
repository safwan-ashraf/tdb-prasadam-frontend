export interface Temple {
  id: string
  name: string
  place: string
}

export interface Item {
  id: string
  templeId: string
  name: string
  description: string
  price: number
  active: boolean
}

export interface Counter {
  id: string
  templeId: string
  name: string
}

export interface OrderRequest {
  templeId: string
  counterId: string
  devoteeName: string
  phone: string
  collectionDate: string
  lines: { itemId: string; quantity: number }[]
}

export const orderStatuses = ['Placed', 'Collected', 'Cancelled'] as const

export type OrderStatus = (typeof orderStatuses)[number]

export interface Order {
  id: string
  counterName: string
  devoteeName: string
  phone: string
  collectionDate: string
  items: { name: string; quantity: number }[]
  total: number
  status: OrderStatus
}

export interface OrderQuery {
  status: OrderStatus | ''
  date: string
  phone: string
  page: number
}

export interface OrderPage {
  orders: Order[]
  page: number
  totalPages: number
  totalCount: number
}
