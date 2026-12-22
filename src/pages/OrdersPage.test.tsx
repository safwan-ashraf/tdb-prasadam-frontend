import { screen, waitFor, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import * as api from '../api/mockApi'
import { renderApp } from '../testUtils'
import { formatDate, todayInIndia } from '../utils/format'

afterEach(() => vi.restoreAllMocks())

const rows = () => screen.findAllByRole('listitem')

test('lists each order with its date, name, items, total and status', async () => {
  renderApp('/orders?phone=9000000104')

  const [order] = await rows()
  expect(order).toHaveTextContent(formatDate(todayInIndia()))
  expect(order).toHaveTextContent('Anjali Varma')
  expect(order).toHaveTextContent('2 × Vella Payasam, 1 × Aval')
  expect(order).toHaveTextContent('₹190')
  expect(order).toHaveTextContent('Placed')
})

test('filtering by status shows only matching orders and goes back to page 1', async () => {
  const user = renderApp('/orders?page=2')
  expect(await screen.findByText('Page 2 of 5')).toBeInTheDocument()

  await user.selectOptions(screen.getByLabelText('Status'), 'Collected')

  expect(await screen.findByText(/^Page 1 of/)).toBeInTheDocument()
  for (const order of await rows()) {
    expect(within(order).getByText('Collected')).toBeInTheDocument()
  }
})

test('filters by collection date', async () => {
  const user = renderApp('/orders')

  await user.type(screen.getByLabelText('Collection date'), todayInIndia())

  expect(await screen.findByText('5 orders')).toBeInTheDocument()
  for (const order of await rows()) {
    expect(order).toHaveTextContent(formatDate(todayInIndia()))
  }
})

test('searches by phone number once typing stops', async () => {
  const getOrders = vi.spyOn(api, 'getOrders')
  const user = renderApp('/orders')
  await rows()

  await user.type(screen.getByLabelText('Phone number'), '+91 90000 00123')

  expect(await screen.findByText('1 order')).toBeInTheDocument()
  expect(await rows()).toHaveLength(1)
  expect(getOrders).toHaveBeenCalledTimes(2)
})

test('keeps the filters and page after a page refresh', async () => {
  renderApp('/orders?status=Collected&page=2')

  expect(await screen.findByText(/^Page 2 of/)).toBeInTheDocument()
  expect(screen.getByLabelText('Status')).toHaveValue('Collected')
})

test('moves between pages', async () => {
  const user = renderApp('/orders')
  await user.click(await screen.findByRole('button', { name: 'Next' }))
  expect(await screen.findByText('Page 2 of 5')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Previous' }))
  expect(await screen.findByText('Page 1 of 5')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
})

test.each([
  { url: '/orders?page=99', page: 'Page 5 of 5' },
  { url: '/orders?page=abc&status=Lost&date=soon', page: 'Page 1 of 5' },
])('handles the address $url', async ({ url, page }) => {
  renderApp(url)

  expect(await screen.findByText(page)).toBeInTheDocument()
})

test('says when no orders match and clears the filters', async () => {
  const user = renderApp('/orders?phone=5555555555')
  await user.click(await screen.findByRole('button', { name: 'Clear filters' }))

  expect(await screen.findByText('Page 1 of 5')).toBeInTheDocument()
  expect(screen.getByLabelText('Phone number')).toHaveValue('')
})

test('keeps the order when cancelling is not confirmed', async () => {
  const cancelOrder = vi.spyOn(api, 'cancelOrder')
  const user = renderApp('/orders?phone=9000000105')
  await user.click(await screen.findByRole('button', { name: 'Cancel order TDB-1006' }))

  await user.click(screen.getByRole('button', { name: 'Keep order' }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.getByRole('listitem')).toHaveTextContent('Placed')
  expect(cancelOrder).not.toHaveBeenCalled()
})

test('shows a cancelled order in place, after a failed try and a double-click', async () => {
  const getOrders = vi.spyOn(api, 'getOrders')
  const cancelOrder = vi.spyOn(api, 'cancelOrder')
  const user = renderApp('/orders?status=Placed&phone=9000000106')
  await user.click(await screen.findByRole('button', { name: 'Cancel order TDB-1007' }))

  api.apiConfig.failureRate = 1
  await user.click(screen.getByRole('button', { name: 'Yes, cancel order' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Please try again')

  api.apiConfig.failureRate = 0
  await user.dblClick(screen.getByRole('button', { name: 'Yes, cancel order' }))

  await waitFor(() => expect(screen.getByRole('listitem')).toHaveTextContent('Cancelled'))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /Cancel order/ })).not.toBeInTheDocument()
  expect(cancelOrder).toHaveBeenCalledTimes(2)
  expect(getOrders).toHaveBeenCalledTimes(1)
})

test('moves focus to the order after cancelling it with the keyboard', async () => {
  const user = renderApp('/orders?phone=9000000108')
  const cancel = await screen.findByRole('button', { name: 'Cancel order TDB-1009' })
  cancel.focus()
  await user.keyboard('{Enter}')
  screen.getByRole('button', { name: 'Yes, cancel order' }).focus()

  await user.keyboard('{Enter}')

  await waitFor(() => expect(screen.getByRole('heading', { name: 'TDB-1009' })).toHaveFocus())
  expect(screen.getByRole('listitem')).toHaveTextContent('Cancelled')
})
