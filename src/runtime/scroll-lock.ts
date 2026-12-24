/**
 * Page scroll ownership that belongs to the drawer. The lock itself (overflow,
 * scrollbar gap, Mobile Safari workaround and pinned body) is
 * `@samline/scroll-lock`; this file keeps the two document settings it does
 * not own: `scroll-behavior` and `history.scrollRestoration`.
 */
type InlineStyleSnapshot = { value: string; priority: string }

const readInlineStyle = (element: HTMLElement, property: string): InlineStyleSnapshot => ({
  value: element.style.getPropertyValue(property),
  priority: element.style.getPropertyPriority(property),
})

const restoreInlineStyle = (
  element: HTMLElement,
  property: string,
  snapshot: InlineStyleSnapshot
) => {
  if (snapshot.value) element.style.setProperty(property, snapshot.value, snapshot.priority)
  else element.style.removeProperty(property)
}

let scrollBehaviorCount = 0
let previousScrollBehavior: InlineStyleSnapshot = { value: '', priority: '' }
let scrollRestorationCount = 0
let previousScrollRestoration: ScrollRestoration | null = null

export const lockDocumentScrollBehavior = (): (() => void) => {
  if (typeof document === 'undefined') return () => {}
  if (scrollBehaviorCount === 0) {
    previousScrollBehavior = readInlineStyle(document.documentElement, 'scroll-behavior')
    document.documentElement.style.scrollBehavior = 'auto'
  }
  scrollBehaviorCount++
  let released = false
  return () => {
    if (released) return
    released = true
    scrollBehaviorCount = Math.max(0, scrollBehaviorCount - 1)
    if (scrollBehaviorCount === 0) {
      restoreInlineStyle(document.documentElement, 'scroll-behavior', previousScrollBehavior)
      previousScrollBehavior = { value: '', priority: '' }
    }
  }
}

export const lockScrollRestoration = (): (() => void) => {
  if (typeof window === 'undefined' || !window.history) return () => {}
  if (scrollRestorationCount === 0) {
    previousScrollRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
  }
  scrollRestorationCount++
  let released = false
  return () => {
    if (released) return
    released = true
    scrollRestorationCount = Math.max(0, scrollRestorationCount - 1)
    if (scrollRestorationCount === 0 && previousScrollRestoration !== null) {
      window.history.scrollRestoration = previousScrollRestoration
      previousScrollRestoration = null
    }
  }
}
