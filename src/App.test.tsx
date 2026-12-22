import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import { App } from './App'

test('the header link goes back to a fresh items page', async () => {
  const user = userEvent.setup()
  render(
    <MemoryRouter initialEntries={['/?temple=ambalappuzha&search=pal']}>
      <App />
    </MemoryRouter>,
  )
  await screen.findByRole('heading', { name: 'Palpayasam' })

  await user.click(screen.getByRole('link', { name: 'Prasadam pre-order' }))

  expect(await screen.findByRole('heading', { name: 'Modakam' })).toBeInTheDocument()
  expect(screen.getByLabelText('Search prasadam')).toHaveValue('')
})
