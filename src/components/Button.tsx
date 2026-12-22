import type { ComponentProps } from 'react'

export function Button(props: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className="min-h-11 cursor-pointer rounded-lg bg-primary px-4 font-semibold text-white transition-colors hover:bg-primary-dark"
      {...props}
    />
  )
}
