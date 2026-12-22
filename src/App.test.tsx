import { screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderApp } from './testUtils'

test('the header link goes back to a fresh items page', async () => {
  const user = renderApp('/?temple=ambalappuzha&search=pal')
  await screen.findByRole('heading', { name: 'Palpayasam' })

  await user.click(screen.getByRole('link', { name: 'Prasadam pre-order' }))

  expect(await screen.findByRole('heading', { name: 'Modakam' })).toBeInTheDocument()
  expect(screen.getByLabelText('Search prasadam')).toHaveValue('')
})

test('an unknown address opens the items page', async () => {
  renderApp('/nothing-here')

  expect(await screen.findByRole('heading', { name: 'Aravana' })).toBeInTheDocument()
})
