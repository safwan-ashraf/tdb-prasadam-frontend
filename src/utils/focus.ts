export function focusHeading(selector = 'h1') {
  const heading =
    document.querySelector<HTMLElement>(selector) ?? document.querySelector<HTMLElement>('h1')
  if (!heading) return
  heading.tabIndex = -1
  heading.focus()
}
