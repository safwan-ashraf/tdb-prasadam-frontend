import { act, renderHook } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { useAction } from './useAction'

test('ignores a second run until the first one ends', async () => {
  const pending = Promise.withResolvers<void>()
  const action = vi.fn(() => pending.promise)
  const { result } = renderHook(() => useAction(action))

  act(() => {
    void result.current.run('first')
    void result.current.run('second')
  })
  expect(action).toHaveBeenCalledExactlyOnceWith('first')

  await act(async () => pending.resolve())
  await act(() => result.current.run('third'))
  expect(action).toHaveBeenCalledTimes(2)
})
