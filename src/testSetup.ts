import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'
import { apiConfig } from './api/mockApi'

beforeEach(() => {
  Object.assign(apiConfig, { failureRate: 0, minDelay: 0, maxDelay: 0 })
})

afterEach(cleanup)
