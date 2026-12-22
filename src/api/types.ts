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
