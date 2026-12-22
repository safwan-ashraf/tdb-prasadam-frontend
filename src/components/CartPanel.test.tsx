import { screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderApp } from '../testUtils'

const cart = () => within(screen.getByRole('region', { name: 'Your cart' }))

async function addItems(...names: string[]) {
  const user = renderApp()
  for (const name of names) {
    await user.click(await screen.findByRole('button', { name: `Add ${name} to cart` }))
  }
  return user
}

test('2 Aravana at ₹100 and 1 Appam at ₹50 shows a total of ₹250', async () => {
  await addItems('Aravana', 'Aravana', 'Appam')

  expect(cart().getAllByRole('listitem')).toHaveLength(2)
  expect(cart().getByText('₹200')).toBeInTheDocument()
  expect(cart().getByText('Total').parentElement).toHaveTextContent('₹250')
})

test('changes quantities and removes items', async () => {
  const user = await addItems('Aravana')

  await user.click(cart().getByRole('button', { name: 'Increase Aravana' }))
  expect(cart().getByText('Total').parentElement).toHaveTextContent('₹200')

  await user.click(cart().getByRole('button', { name: 'Decrease Aravana' }))
  expect(cart().getByText('Total').parentElement).toHaveTextContent('₹100')
  await user.click(cart().getByRole('button', { name: 'Decrease Aravana' }))
  expect(cart().getByText('Total').parentElement).toHaveTextContent('₹100')

  await user.click(cart().getByRole('button', { name: 'Remove Aravana' }))
  expect(cart().getByText(/Your cart is empty/)).toBeInTheDocument()
  expect(cart().getByRole('heading', { name: 'Your cart' })).toHaveFocus()
})

test('stops at 10 of the same item and says why', async () => {
  await addItems(...Array<string>(11).fill('Aravana'))

  expect(cart().getByText('Total').parentElement).toHaveTextContent('₹1,000')
  expect(cart().getByRole('button', { name: 'Increase Aravana' })).toHaveAttribute(
    'aria-disabled',
    'true',
  )
  expect(cart().getByText('You can order up to 10 of each item.')).toBeInTheDocument()
})

test('keeps the cart after a page refresh', async () => {
  const user = await addItems('Aravana', 'Appam')
  user.unmount()

  renderApp()

  expect(await screen.findByRole('link', { name: 'Cart (2)' })).toBeInTheDocument()
  expect((await screen.findByText('Total')).parentElement).toHaveTextContent('₹150')
})

test.each(['not json', '[{"itemId":"s1"}]', '{}'])('ignores the damaged saved cart %s', (saved) => {
  localStorage.setItem('prasadam-cart', saved)
  renderApp()

  expect(screen.getByRole('link', { name: 'Cart (0)' })).toBeInTheDocument()
})

test('asks before replacing a cart from another temple', async () => {
  const user = await addItems('Aravana')
  await user.selectOptions(screen.getByLabelText('Temple'), 'ambalappuzha')
  const add = await screen.findByRole('button', { name: 'Add Palpayasam to cart' })

  await user.click(add)
  await user.click(screen.getByRole('button', { name: 'Keep my cart' }))
  expect(cart().getByRole('heading', { name: 'Aravana' })).toBeInTheDocument()

  await user.click(add)
  await user.click(screen.getByRole('button', { name: 'Start new cart' }))
  expect(cart().getAllByRole('listitem')).toHaveLength(1)
  expect(cart().getByRole('heading', { name: 'Palpayasam' })).toBeInTheDocument()
})
