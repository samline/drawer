import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { set } from '../src/helpers'

/**
 * Internal style and cleanup helpers. Test-only vaul ports (`reset`,
 * `assignStyle`, `isInView`) were removed: no runtime path used them.
 */

describe('helpers', () => {
  let el: HTMLDivElement

  beforeEach(() => {
    el = document.createElement('div')
    document.body.appendChild(el)
  })

  afterEach(() => {
    el.remove()
  })

  describe('set (G5)', () => {
    it('writes inline styles', () => {
      set(el, { color: 'red', backgroundColor: 'blue' })
      expect(el.style.color).toBe('red')
      expect(el.style.backgroundColor).toBe('blue')
    })

    it('writes CSS custom properties via setProperty', () => {
      set(el, { '--my-var': '42px' })
      expect(el.style.getPropertyValue('--my-var')).toBe('42px')
    })

    it('ignores null / non-HTMLElement', () => {
      expect(() => set(null, { color: 'red' })).not.toThrow()
      expect(() => set(undefined, { color: 'red' })).not.toThrow()
    })
  })
})
