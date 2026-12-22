import { screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import * as api from '../api/mockApi'
import { renderApp } from '../testUtils'
import { formatDate, todayInIndia } from '../utils/format'

afterEach(() => vi.restoreAllMocks())

async function fillOrder() {
  const user = renderApp()
  await user.click(await screen.findByRole('button', { name: 'Add Aravana to cart' }))
  await user.click(screen.getByRole('button', { name: 'Add Aravana to cart' }))
  await user.click(screen.getByRole('button', { name: 'Add Appam to cart' }))
  await user.click(screen.getByRole('link', { name: 'Continue to order' }))
  await user.type(await screen.findByLabelText('Full name'), ' Lakshmi ')
  await user.type(screen.getByLabelText('Phone number'), '+91 98765 43210')
  await user.selectOptions(screen.getByLabelText('Collection counter'), 'Pamba Counter')
  await user.type(screen.getByLabelText('Collection date'), todayInIndia())
  return user
}

test('double-clicking Place order creates one order and shows its details', async () => {
  const createOrder = vi.spyOn(api, 'createOrder')
  const user = await fillOrder()
  Object.assign(api.apiConfig, { minDelay: 100, maxDelay: 100 })

  await user.dblClick(screen.getByRole('button', { name: 'Place order' }))

  expect(screen.getByRole('button', { name: 'Placing order…' })).toBeDisabled()
  expect(await screen.findByRole('heading', { name: 'Order placed' })).toBeInTheDocument()
  expect(createOrder).toHaveBeenCalledOnce()
  expect(createOrder.mock.calls[0]?.[0]).toMatchObject({
    devoteeName: 'Lakshmi',
    phone: '9876543210',
  })
  expect(screen.getByText('Order number').nextSibling).toHaveTextContent(/^TDB-\d+$/)
  expect(screen.getByText('Collection counter').nextSibling).toHaveTextContent('Pamba Counter')
  expect(screen.getByText('Collection date').nextSibling).toHaveTextContent(
    formatDate(todayInIndia()),
  )
  expect(screen.getByText('Total').nextSibling).toHaveTextContent('₹250')
})

test('empties the cart and the form after a successful order', async () => {
  const user = await fillOrder()
  await user.click(screen.getByRole('button', { name: 'Place order' }))
  await screen.findByRole('heading', { name: 'Order placed' })

  expect(screen.getByRole('link', { name: 'Cart (0)' })).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Order more prasadam' }))
  await user.click(await screen.findByRole('button', { name: 'Add Aravana to cart' }))
  await user.click(screen.getByRole('link', { name: 'Continue to order' }))
  expect(await screen.findByLabelText('Full name')).toHaveValue('')
})

test('keeps the cart and form after a failure, and a retry works', async () => {
  const user = await fillOrder()
  api.apiConfig.failureRate = 1

  await user.click(screen.getByRole('button', { name: 'Place order' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Your order was not placed')
  expect(screen.getByRole('button', { name: 'Place order' })).toHaveFocus()
  const cart = within(screen.getByRole('region', { name: 'Your cart' }))
  expect(cart.getByText('Total').parentElement).toHaveTextContent('₹250')
  expect(screen.getByLabelText('Full name')).toHaveValue(' Lakshmi ')
  expect(screen.getByLabelText('Phone number')).toHaveValue('+91 98765 43210')
  expect(screen.getByLabelText('Collection counter')).toHaveDisplayValue('Pamba Counter')
  expect(screen.getByLabelText('Collection date')).toHaveValue(todayInIndia())

  api.apiConfig.failureRate = 0
  await user.click(screen.getByRole('button', { name: 'Place order' }))
  expect(await screen.findByRole('heading', { name: 'Order placed' })).toBeInTheDocument()
})

test('does not place an invalid order', async () => {
  const createOrder = vi.spyOn(api, 'createOrder')
  const user = await fillOrder()
  await user.clear(screen.getByLabelText('Phone number'))

  await user.click(screen.getByRole('button', { name: 'Place order' }))

  expect(screen.getByLabelText('Phone number')).toBeInvalid()
  expect(createOrder).not.toHaveBeenCalled()
})

test('opening the confirmation without an order shows the items', async () => {
  renderApp('/confirmation')

  expect(await screen.findByRole('heading', { name: 'Aravana' })).toBeInTheDocument()
})
