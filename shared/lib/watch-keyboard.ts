// Mobile browsers can restore the viewport with the edited field behind the
// sticky header. Only correct a keyboard-sized contraction and recovery.
export function watchKeyboard(header: HTMLElement) {
  const viewport = window.visualViewport
  if (!viewport) return
  const controller = new AbortController()
  const { signal } = controller
  let field: HTMLInputElement | HTMLTextAreaElement | undefined
  let height = 0
  let width = 0
  let contracted = false
  let timer = 0

  function clear() {
    window.clearTimeout(timer)
    field = undefined
  }

  document.addEventListener(
    'focusin',
    event => {
      clear()
      const target = event.target
      if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return
      if (header.contains(target) || target.closest('dialog,[role="dialog"]')) return
      field = target
      height = viewport.height
      width = viewport.width
      contracted = false
    },
    { signal }
  )

  const restore = () => {
    if (!field?.isConnected || !contracted || viewport.height < height - 60) return
    if (document.activeElement !== field && document.activeElement !== document.body) return clear()
    const edge = header.getBoundingClientRect().bottom
    const rect = field.getBoundingClientRect()
    if (
      rect.top < edge &&
      rect.bottom > 0 &&
      edge > 0 &&
      edge + rect.height + 12 < viewport.height
    ) {
      window.scrollBy({ top: rect.top - edge - 12, behavior: 'instant' })
    }
    clear()
  }
  const schedule = () => {
    if (!field) return
    if (viewport.scale !== 1 || Math.abs(viewport.width - width) > 3) return clear()
    if (viewport.height < height - 100) contracted = true
    window.clearTimeout(timer)
    timer = window.setTimeout(restore, 230)
  }
  viewport.addEventListener('resize', schedule, { signal })
  document.addEventListener('focusout', schedule, { signal })
  for (const type of ['pointerdown', 'touchmove', 'wheel']) {
    document.addEventListener(type, clear, { capture: true, passive: true, signal })
  }
  return () => {
    clear()
    controller.abort()
  }
}
