import { afterEach, expect, test, vi } from 'vitest'
import { todayInIndia } from './format'
import { validateOrderForm } from './validation'

const valid = { name: 'Lakshmi', phone: '9876543210', counterId: 'c1', date: '2026-12-22' }

function errorsFor(change: Partial<typeof valid>) {
  return validateOrderForm({ ...valid, ...change }, ['c1', 'c2'], '2026-12-22')
}

afterEach(() => {
  vi.useRealTimers()
})

test('accepts valid details, including collection today', () => {
  expect(errorsFor({})).toEqual({})
})

test.each(['+91 98765 43210', '98765-43210'])('accepts the phone number %s', (phone) => {
  expect(errorsFor({ phone })).toEqual({})
})

test.each(['', '12345', '5876543210', '98765432101', 'abcdefghij'])(
  'rejects the phone number "%s"',
  (phone) => {
    expect(errorsFor({ phone })).toEqual({ phone: 'Enter a 10-digit Indian mobile number' })
  },
)

test('rejects a blank name, an unknown counter and a missing date', () => {
  expect(errorsFor({ name: '  ', counterId: 'other-temple', date: '' })).toEqual({
    name: 'Enter your full name',
    counterId: 'Choose a collection counter',
    date: 'Choose a collection date',
  })
})

test('rejects a collection date in the past', () => {
  expect(errorsFor({ date: '2026-12-21' })).toEqual({
    date: "The collection date can't be in the past",
  })
})

test('uses the date in India, not in UTC', () => {
  vi.useFakeTimers()
  vi.setSystemTime('2026-12-21T19:00:00Z')

  expect(todayInIndia()).toBe('2026-12-22')
})
