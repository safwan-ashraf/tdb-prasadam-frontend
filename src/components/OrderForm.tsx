import { useEffect, useRef, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import type { Counter } from '../api/types'
import { todayInIndia } from '../utils/format'
import { readJson, writeJson } from '../utils/storage'
import { validateOrderForm, type OrderFormValues } from '../utils/validation'
import { Button } from './Button'
import { Field } from './Field'

const STORAGE_KEY = 'prasadam-order-form'
const emptyForm: OrderFormValues = { name: '', phone: '', counterId: '', date: '' }

function isOrderForm(value: unknown): value is OrderFormValues {
  if (typeof value !== 'object' || value === null) return false
  const form = value as Partial<OrderFormValues>

  return [form.name, form.phone, form.counterId, form.date].every(
    (text) => typeof text === 'string',
  )
}

function readForm(): OrderFormValues {
  const saved = readJson(sessionStorage, STORAGE_KEY)
  return isOrderForm(saved) ? saved : emptyForm
}

export function clearSavedForm() {
  sessionStorage.removeItem(STORAGE_KEY)
}

interface OrderFormProps {
  counters: Counter[]
  isSubmitting: boolean
  submitError: string | null
  onSubmit: (values: OrderFormValues) => void
}

export function OrderForm({ counters, isSubmitting, submitError, onSubmit }: OrderFormProps) {
  const [values, setValues] = useState(readForm)
  const [showErrors, setShowErrors] = useState(false)
  const submitButton = useRef<HTMLButtonElement>(null)
  const today = todayInIndia()
  const counterIds = counters.map((counter) => counter.id)
  const errors = showErrors ? validateOrderForm(values, counterIds, today) : {}

  useEffect(() => writeJson(sessionStorage, STORAGE_KEY, values), [values])

  useEffect(() => {
    if (submitError) submitButton.current?.focus()
  }, [submitError])

  function change(name: keyof OrderFormValues, value: string) {
    setValues((current) => ({ ...current, [name]: value }))
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    flushSync(() => setShowErrors(true))
    const firstInvalid = form.querySelector<HTMLElement>('[aria-invalid="true"]')

    if (firstInvalid) firstInvalid.focus()
    else onSubmit(values)
  }

  return (
    <form noValidate onSubmit={submit} className="card grid gap-4 p-4">
      <h2 className="text-xl font-bold">Collection details</h2>
      <Field label="Full name" error={errors.name}>
        {(field) => (
          <input
            {...field}
            autoComplete="name"
            value={values.name}
            onChange={(event) => change('name', event.target.value)}
          />
        )}
      </Field>
      <Field label="Phone number" error={errors.phone}>
        {(field) => (
          <input
            {...field}
            type="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={(event) => change('phone', event.target.value)}
          />
        )}
      </Field>
      <Field label="Collection counter" error={errors.counterId}>
        {(field) => (
          <select
            {...field}
            value={counterIds.includes(values.counterId) ? values.counterId : ''}
            onChange={(event) => change('counterId', event.target.value)}
          >
            <option value="">Choose a counter</option>
            {counters.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label="Collection date" error={errors.date}>
        {(field) => (
          <input
            {...field}
            type="date"
            min={today}
            value={values.date}
            onChange={(event) => change('date', event.target.value)}
          />
        )}
      </Field>
      {submitError && (
        <div role="alert" className="rounded-lg border border-danger p-3">
          <p className="font-semibold text-danger">Your order was not placed</p>
          <p>{submitError} Your cart and details are still here, so you can try again.</p>
        </div>
      )}
      <Button ref={submitButton} type="submit">{isSubmitting ? 'Placing order…' : 'Place order'}</Button>
    </form>
  )
}
