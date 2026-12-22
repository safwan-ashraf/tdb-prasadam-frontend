import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'
import { apiConfig } from './api/mockApi'

HTMLDialogElement.prototype.showModal = function () {
  this.open = true
}

HTMLDialogElement.prototype.close = function () {
  this.open = false
  this.dispatchEvent(new Event('close'))
}

beforeEach(() => {
  Object.assign(apiConfig, { failureRate: 0, minDelay: 0, maxDelay: 0 })
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
})
