import type { CommonDrawerDirection } from './core'

interface Style {
  [key: string]: string
}

/**
 * Apply inline styles to an element. Keys starting with `--` are
 * written as custom properties; other keys use CSSOM property names.
 * Restoration is owned by each caller (scroll lock, background scale,
 * nested transforms), so this helper keeps no style cache.
 */
export const set = (el: Element | HTMLElement | null | undefined, styles: Style) => {
  if (!el || !(el instanceof HTMLElement)) return

  for (const [key, value] of Object.entries(styles)) {
    if (key.startsWith('--')) {
      el.style.setProperty(key, value)
      continue
    }
    ;(el.style as unknown as Record<string, string>)[key] = value
  }
}

export const isVertical = (direction: CommonDrawerDirection): boolean => {
  return direction === 'top' || direction === 'bottom'
}
