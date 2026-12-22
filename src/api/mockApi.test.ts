import { afterEach, expect, test, vi } from 'vitest'
import { apiConfig, getItems, getTemples } from './mockApi'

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
