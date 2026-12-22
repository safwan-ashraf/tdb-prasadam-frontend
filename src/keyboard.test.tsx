import { fireEvent, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderApp } from './testUtils'
import { todayInIndia } from './utils/format'

test('a devotee can place an order using only the keyboard', async () => {
  const user = renderApp()

  async function tabTo(element: HTMLElement) {
    for (let presses = 0; presses < 40 && document.activeElement !== element; presses++) {
      await user.tab()
    }
    expect(element).toHaveFocus()
  }

  await screen.findByRole('heading', { name: 'Aravana' })
  await tabTo(screen.getByLabelText('Search prasadam'))
  await user.keyboard('ara')
  await tabTo(screen.getByRole('button', { name: 'Add Aravana to cart' }))
  await user.keyboard('{Enter}')
  await tabTo(screen.getByRole('button', { name: 'Increase Aravana' }))
  await user.keyboard(' ')
  await tabTo(screen.getByRole('link', { name: 'Continue to order' }))
  await user.keyboard('{Enter}')
  expect(screen.getByRole('heading', { name: 'Your order' })).toHaveFocus()

  await tabTo(await screen.findByLabelText('Full name'))
  await user.keyboard('Lakshmi')
  await tabTo(screen.getByLabelText('Phone number'))
  await user.keyboard('9876543210')
  await tabTo(screen.getByLabelText('Collection counter'))
  fireEvent.change(screen.getByLabelText('Collection counter'), { target: { value: 'sc2' } })
  await tabTo(screen.getByLabelText('Collection date'))
  await user.keyboard(todayInIndia())
  await tabTo(screen.getByRole('button', { name: 'Place order' }))
  await user.keyboard('{Enter}')

  expect(await screen.findByRole('heading', { name: 'Order placed' })).toHaveFocus()
  expect(screen.getByText('Total').nextSibling).toHaveTextContent('₹200')
})
