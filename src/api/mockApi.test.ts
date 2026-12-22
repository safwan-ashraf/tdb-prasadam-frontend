import { afterEach, expect, test, vi } from 'vitest'
import { apiConfig, createOrder, getItems, getOrders, getTemples } from './mockApi'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

test('returns only the items of the requested temple', async () => {
  const items = await getItems('sabarimala')

  expect(items).toHaveLength(8)
  expect(items.every((item) => item.templeId === 'sabarimala')).toBe(true)
})

test('rejects when a call fails', async () => {
  apiConfig.failureRate = 1

  await expect(getTemples()).rejects.toThrow('The temple server did not respond.')
})

test.each([
  { random: 0, delay: 200 },
  { random: 0.5, delay: 600 },
])('answers after $delay ms when random is $random', async ({ random, delay }) => {
  vi.useFakeTimers()
  vi.spyOn(Math, 'random').mockReturnValue(random)
  Object.assign(apiConfig, { minDelay: 200, maxDelay: 1000 })
  const answered = vi.fn()
  void getTemples().then(answered)

  await vi.advanceTimersByTimeAsync(delay - 1)
  expect(answered).not.toHaveBeenCalled()

  await vi.advanceTimersByTimeAsync(1)
  expect(answered).toHaveBeenCalledOnce()
})

const request = {
  templeId: 'sabarimala',
  counterId: 'sc1',
  devoteeName: 'Lakshmi',
  phone: '9876543210',
  collectionDate: '2026-12-25',
}

test('works out the order total from its own prices', async () => {
  const order = await createOrder({
    ...request,
    lines: [
      { itemId: 's1', quantity: 2 },
      { itemId: 's2', quantity: 1 },
    ],
  })

  expect(order).toMatchObject({ counterName: 'Sannidhanam Counter', total: 250 })
})

test.each([
  { name: 'an inactive item', itemId: 's8' },
  { name: "another temple's item", itemId: 'a1' },
])('refuses an order with $name', async ({ itemId }) => {
  await expect(createOrder({ ...request, lines: [{ itemId, quantity: 1 }] })).rejects.toThrow(
    'An item in your cart is no longer available.',
  )
})

test.each(['+91 90000 001', '90000-001', '0000001'])(
  'finds orders by the partial phone number %s',
  async (phone) => {
    const { totalCount } = await getOrders({ status: '', date: '', phone, page: 1 })

    expect(totalCount).toBe(50)
  },
)
