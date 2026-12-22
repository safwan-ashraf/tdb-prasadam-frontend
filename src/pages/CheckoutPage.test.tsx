import { screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderApp } from '../testUtils'

const cartLine = { itemId: 's1', templeId: 'sabarimala', name: 'Aravana', price: 100, quantity: 2 }

function renderCheckout() {
  localStorage.setItem('prasadam-cart', JSON.stringify([cartLine]))
  return renderApp('/checkout')
}

test('shows a message next to each invalid field and clears it once corrected', async () => {
  const user = renderCheckout()
  await user.type(await screen.findByLabelText('Collection date'), '2020-01-01')
  expect(screen.getByLabelText('Full name')).toBeValid()

  await user.click(screen.getByRole('button', { name: 'Place order' }))

  expect(screen.getByLabelText('Full name')).toHaveAccessibleDescription('Enter your full name')
  expect(screen.getByLabelText('Full name')).toHaveFocus()
  expect(screen.getByLabelText('Phone number')).toHaveAccessibleDescription(
    'Enter a 10-digit Indian mobile number',
  )
  expect(screen.getByLabelText('Collection counter')).toHaveAccessibleDescription(
    'Choose a collection counter',
  )
  expect(screen.getByLabelText('Collection date')).toHaveAccessibleDescription(
    "The collection date can't be in the past",
  )

  await user.type(screen.getByLabelText('Full name'), 'Lakshmi')
  expect(screen.getByLabelText('Full name')).toBeValid()
})

test("offers only the counters of the cart's temple", async () => {
  renderCheckout()

  const options = within(await screen.findByLabelText('Collection counter')).getAllByRole('option')

  expect(options.map((option) => option.textContent)).toEqual([
    'Choose a counter',
    'Sannidhanam Counter',
    'Pamba Counter',
    'Nilakkal Counter',
  ])
})

test('keeps the form values after a page refresh', async () => {
  const user = renderCheckout()
  await user.type(await screen.findByLabelText('Full name'), 'Lakshmi')
  await user.selectOptions(screen.getByLabelText('Collection counter'), 'Pamba Counter')
  user.unmount()

  renderCheckout()

  expect(await screen.findByLabelText('Full name')).toHaveValue('Lakshmi')
  expect(screen.getByLabelText('Collection counter')).toHaveDisplayValue('Pamba Counter')
})

test('ignores a damaged saved form', async () => {
  sessionStorage.setItem('prasadam-order-form', '{"name":5}')
  renderCheckout()

  expect(await screen.findByLabelText('Full name')).toHaveValue('')
})

test('sends the devotee back to the items when the cart is empty', async () => {
  const user = renderApp('/checkout')

  await user.click(screen.getByRole('button', { name: 'Browse prasadam' }))

  expect(await screen.findByRole('heading', { name: 'Aravana' })).toBeInTheDocument()
})
