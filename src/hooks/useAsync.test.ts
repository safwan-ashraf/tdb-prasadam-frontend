import { act, renderHook } from '@testing-library/react'
import { expect, test } from 'vitest'
import { useAsync } from './useAsync'

test('a late response never replaces a newer one', async () => {
  const older = Promise.withResolvers<string>()
  const newer = Promise.withResolvers<string>()
  const loadOlder = () => older.promise
  const loadNewer = () => newer.promise

  const { result, rerender } = renderHook(({ load }) => useAsync(load), {
    initialProps: { load: loadOlder },
  })
  rerender({ load: loadNewer })

  await act(async () => newer.resolve('newer'))
  await act(async () => older.resolve('older'))

  expect(result.current).toMatchObject({ status: 'success', data: 'newer' })
})
