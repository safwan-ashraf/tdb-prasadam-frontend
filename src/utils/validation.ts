export interface OrderFormValues {
  name: string
  phone: string
  counterId: string
  date: string
}

type OrderFormErrors = Partial<Record<keyof OrderFormValues, string>>

export function validateOrderForm(
  values: OrderFormValues,
  counterIds: string[],
  today: string,
): OrderFormErrors {
  const errors: OrderFormErrors = {}

  if (values.name.trim().length < 2) {
    errors.name = 'Enter your full name'
  }

  if (!/^(\+91)?[6-9]\d{9}$/.test(values.phone.replace(/[\s-]/g, ''))) {
    errors.phone = 'Enter a 10-digit Indian mobile number'
  }

  if (!counterIds.includes(values.counterId)) {
    errors.counterId = 'Choose a collection counter'
  }

  if (!values.date) {
    errors.date = 'Choose a collection date'
  } else if (values.date < today) {
    errors.date = "The collection date can't be in the past"
  }

  return errors
}
