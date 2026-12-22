import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import { App } from './App'

test('shows the app name and the page heading', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  )

  expect(screen.getByRole('link', { name: 'Prasadam pre-order' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Order temple prasadam' })).toBeInTheDocument()
})
