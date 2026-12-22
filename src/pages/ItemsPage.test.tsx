import { screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import * as api from '../api/mockApi'
import { renderApp } from '../testUtils'

afterEach(() => vi.restoreAllMocks())

test('shows the items and prices of the chosen temple', async () => {
  const user = renderApp()
  expect(await screen.findByRole('heading', { name: 'Modakam' })).toBeInTheDocument()
  expect(screen.getByText('₹100')).toBeInTheDocument()

  await user.selectOptions(screen.getByLabelText('Temple'), 'ambalappuzha')

  expect(await screen.findByRole('heading', { name: 'Palpayasam' })).toBeInTheDocument()
  expect(screen.getByText('₹160')).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Modakam' })).not.toBeInTheDocument()
})

test.each(['ara', ' ARA '])('typing "%s" shows Aravana and hides the rest', async (text) => {
  const user = renderApp()
  await screen.findByRole('heading', { name: 'Appam' })

  await user.type(screen.getByLabelText('Search prasadam'), text)

  expect(screen.getAllByRole('listitem')).toHaveLength(1)
  expect(screen.getByRole('heading', { name: 'Aravana' })).toBeInTheDocument()
})

test('does not offer inactive items', async () => {
  renderApp()

  expect(await screen.findAllByRole('listitem')).toHaveLength(7)
  expect(screen.queryByRole('heading', { name: 'Neyyappam' })).not.toBeInTheDocument()
})

test('says when nothing matches and clears the search', async () => {
  const user = renderApp()
  await screen.findByRole('heading', { name: 'Appam' })
  await user.type(screen.getByLabelText('Search prasadam'), 'laddu')
  expect(screen.getByRole('status')).toHaveTextContent('Nothing matches "laddu".')

  await user.click(screen.getByRole('button', { name: 'Clear search' }))

  expect(screen.getAllByRole('listitem')).toHaveLength(7)
  expect(screen.getByLabelText('Search prasadam')).toHaveFocus()
})

test('shows an error when loading fails and loads after trying again', async () => {
  api.apiConfig.failureRate = 1
  const user = renderApp()
  expect(screen.getByRole('status')).toHaveTextContent('Loading temples')
  expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load the temples")

  api.apiConfig.failureRate = 0
  await user.click(screen.getByRole('button', { name: 'Try again' }))

  expect(await screen.findByRole('heading', { name: 'Aravana' })).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('restores the temple and search from the URL', async () => {
  renderApp('/?temple=ambalappuzha&search=pal')

  expect(await screen.findByRole('heading', { name: 'Palpayasam' })).toBeInTheDocument()
  expect(screen.getAllByRole('listitem')).toHaveLength(1)
  expect(screen.getByLabelText('Temple')).toHaveValue('ambalappuzha')
})

test('says so when a temple has nothing to offer', async () => {
  vi.spyOn(api, 'getItems').mockResolvedValue([])
  renderApp()

  expect(await screen.findByText('No prasadam available')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Check again' })).toBeInTheDocument()
})
