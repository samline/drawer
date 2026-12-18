import type { VanillaDrawerOptions } from './render'

interface OpenDialog {
  content: HTMLDivElement | null
  openOrder: number
}

const openDialogStack: OpenDialog[] = []
let fallbackOpenOrder = 0
export const resolveOpenDialogOrder = (order?: number | null, current = 0) =>
  order ?? (current || ++fallbackOpenOrder)

interface ModalIsolationSnapshot {
  ariaHidden: string | null
  inert: boolean
}

const modalIsolationOwners: Array<{ state: OpenDialog; host: HTMLElement }> = []
const modalIsolationSnapshots = new Map<HTMLElement, ModalIsolationSnapshot>()

const getModalIsolationTargets = (host: HTMLElement) => {
  const targets = new Set<HTMLElement>()
  let current: HTMLElement | null = host
  while (current?.parentElement) {
    for (const sibling of current.parentElement.children) {
      if (sibling !== current && sibling instanceof HTMLElement) targets.add(sibling)
    }
    if (current.parentElement === document.body) break
    current = current.parentElement
  }
  return targets
}

const updateModalIsolation = () => {
  const topOwner = modalIsolationOwners[modalIsolationOwners.length - 1]
  const targets = topOwner ? getModalIsolationTargets(topOwner.host) : new Set<HTMLElement>()

  for (const [element, snapshot] of modalIsolationSnapshots) {
    if (targets.has(element)) continue
    if (snapshot.ariaHidden === null) element.removeAttribute('aria-hidden')
    else element.setAttribute('aria-hidden', snapshot.ariaHidden)
    element.inert = snapshot.inert
    modalIsolationSnapshots.delete(element)
  }

  for (const element of targets) {
    if (!modalIsolationSnapshots.has(element)) {
      modalIsolationSnapshots.set(element, {
        ariaHidden: element.getAttribute('aria-hidden'),
        inert: Boolean(element.inert),
      })
    }
    element.setAttribute('aria-hidden', 'true')
    element.inert = true
  }
}

export const acquireModalIsolation = (state: OpenDialog, host: HTMLElement) => {
  const existingIndex = modalIsolationOwners.findIndex(owner => owner.state === state)
  if (existingIndex !== -1) modalIsolationOwners.splice(existingIndex, 1)
  modalIsolationOwners.push({ state, host })
  updateModalIsolation()

  let released = false
  return () => {
    if (released) return
    released = true
    const index = modalIsolationOwners.findIndex(owner => owner.state === state)
    if (index !== -1) modalIsolationOwners.splice(index, 1)
    updateModalIsolation()
  }
}

export const removeFromOpenDialogStack = (state: OpenDialog) => {
  const index = openDialogStack.indexOf(state)
  if (index !== -1) openDialogStack.splice(index, 1)
}

export const registerOpenDialog = (state: OpenDialog, openOrder?: number | null) => {
  removeFromOpenDialogStack(state)
  state.openOrder = openOrder ?? ++fallbackOpenOrder
  const insertionIndex = openDialogStack.findIndex(
    candidate => candidate.openOrder > state.openOrder
  )
  if (insertionIndex === -1) openDialogStack.push(state)
  else openDialogStack.splice(insertionIndex, 0, state)
}

const FOCUSABLE_SELECTOR =
  'a[href], area[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, summary, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]'

// Safari does not move focus to a button or link when it is clicked, so a
// click that opens a drawer leaves document.activeElement on <body>. While
// any drawer exists, a capture listener remembers the control the current
// click pressed so the drawer can return focus to it on close.
let pressedControl: HTMLElement | null = null
let pressTrackers = 0

const rememberPressedControl = (event: Event) => {
  // composedPath reaches a control inside a shadow root; target is its host.
  const target = event.composedPath()[0] ?? event.target
  const pressed = target instanceof Element ? target.closest<HTMLElement>(FOCUSABLE_SELECTOR) : null
  pressedControl = pressed
  // Only the handlers of this click may use it.
  setTimeout(() => {
    if (pressedControl === pressed) pressedControl = null
  })
}

export const trackPressedControls = () => {
  if (pressTrackers++ === 0) document.addEventListener('click', rememberPressedControl, true)
  let released = false
  return () => {
    if (released) return
    released = true
    if (--pressTrackers > 0) return
    document.removeEventListener('click', rememberPressedControl, true)
    pressedControl = null
  }
}

export const getFocusReturnTarget = (): HTMLElement | null => {
  const active = document.activeElement
  if (pressedControl?.isConnected && active?.contains(pressedControl)) return pressedControl
  if (active && active !== document.body) return active as HTMLElement
  return pressedControl?.isConnected ? pressedControl : null
}

// Only sequentially focusable elements participate in the trap. Tag
// selectors also match controls removed from the tab order with a
// negative tabindex, disabled fieldset descendants and hidden subtrees;
// treating those as the first/last stop let Tab escape the dialog.
const getFocusableElements = (content: HTMLElement) => {
  return Array.from(content.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    element =>
      element.tabIndex >= 0 &&
      !(element instanceof HTMLInputElement && element.type === 'hidden') &&
      !element.matches(':disabled') &&
      !element.closest('[hidden], [aria-hidden="true"], [inert]')
  )
}

// Initial focus must not scroll the panel body: a first control lower in
// a long reading area would otherwise open the drawer scrolled past its
// heading. Keyboard users still start from that control.
export const focusFirstElement = (content: HTMLElement) => {
  const first = getFocusableElements(content)[0]
  if (first instanceof HTMLElement) {
    first.focus({ preventScroll: true })
  } else {
    content.tabIndex = -1
    content.focus({ preventScroll: true })
  }
}

const trapFocus = (content: HTMLElement, event: KeyboardEvent) => {
  if (event.key !== 'Tab') return
  const focusables = getFocusableElements(content)
  if (focusables.length === 0) {
    event.preventDefault()
    content.focus()
    return
  }
  const first = focusables[0]!
  const last = focusables[focusables.length - 1]!
  const active = document.activeElement
  if (!active || !content.contains(active)) {
    event.preventDefault()
    ;(event.shiftKey ? last : first).focus()
  } else if (event.shiftKey && active === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && active === last) {
    event.preventDefault()
    first.focus()
  }
}

const handledEscapeEvents = new WeakSet<Event>()
export const getTopOpenContent = () => openDialogStack[openDialogStack.length - 1]?.content ?? null

export const handleDialogKeyDown = (
  state: OpenDialog,
  content: HTMLElement,
  options: VanillaDrawerOptions,
  event: KeyboardEvent,
  onOpenChange: (open: boolean) => void
) => {
  if (openDialogStack[openDialogStack.length - 1] !== state) return
  // Escape while an IME composition is active cancels the composition;
  // it must not also dismiss the drawer and discard the typed text.
  if (event.isComposing || event.keyCode === 229) return
  if (event.key === 'Escape' && options.dismissible !== false) {
    if (handledEscapeEvents.has(event)) return
    handledEscapeEvents.add(event)
    event.preventDefault()
    onOpenChange(false)
  } else if (event.key === 'Tab' && options.modal !== false) trapFocus(content, event)
}
