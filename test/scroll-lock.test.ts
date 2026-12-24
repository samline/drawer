import { isScrollLocked, lockScroll } from '@samline/scroll-lock'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createDrawer, destroyDrawers } from '../src'
import { lockDocumentScrollBehavior, lockScrollRestoration } from '../src/runtime/scroll-lock'
import { fakePlatform, resetPlatform } from './_test-helpers'

/**
 * The lock itself is tested in `@samline/scroll-lock`. These tests cover what
 * the drawer decides: when to lock, when to pin the body and who shares it.
 */
const html = document.documentElement
const body = document.body
// jsdom does not rebuild the `overflow` shorthand from its longhands.
const locked = () => html.style.overflowY === 'hidden'

beforeEach(() => {
  vi.stubGlobal('scrollTo', vi.fn())
})

afterEach(() => {
  destroyDrawers()
  resetPlatform()
  Reflect.deleteProperty(html, 'getBoundingClientRect')
  vi.unstubAllGlobals()
  body.innerHTML = ''
  body.removeAttribute('style')
  html.removeAttribute('style')
  expect(isScrollLocked()).toBe(false)
})

describe('page scroll lock', () => {
  it('locks while a modal drawer is open and restores the page styles', () => {
    html.style.overflowY = 'scroll'
    const drawer = createDrawer({ id: 'lock', content: 'Body' })
    expect(locked()).toBe(false)

    drawer.setOpen(true)
    expect(locked()).toBe(true)
    drawer.setOpen(false)
    expect(html.style.overflowY).toBe('scroll')
  })

  it('locks a drawer that starts open and releases it on destroy', () => {
    const drawer = createDrawer({ id: 'initial', open: true, content: 'Body' })
    expect(locked()).toBe(true)
    drawer.destroy()
    expect(locked()).toBe(false)
  })

  it('moves the width of the removed scrollbar to the body padding', () => {
    html.getBoundingClientRect = () => new DOMRect(0, 0, locked() ? 1200 : 1185, 800)
    body.style.paddingRight = '10px'
    const drawer = createDrawer({ id: 'gap', content: 'Body' })
    drawer.setOpen(true)
    expect(body.style.paddingRight).toBe('25px')
    drawer.setOpen(false)
    expect(body.style.paddingRight).toBe('10px')
  })

  it('adds no padding when the page keeps its width (scrollbar-gutter: stable)', () => {
    html.getBoundingClientRect = () => new DOMRect(0, 0, 1185, 800)
    const drawer = createDrawer({ id: 'stable', content: 'Body' })
    drawer.setOpen(true)
    expect(locked()).toBe(true)
    expect(body.style.paddingRight).toBe('')
  })

  it('leaves the page alone without modal or with disablePreventScroll', () => {
    fakePlatform('safari')
    for (const options of [{ modal: false }, { disablePreventScroll: true }]) {
      const drawer = createDrawer({ id: 'free', content: 'Body', ...options })
      drawer.setOpen(true)
      expect(isScrollLocked()).toBe(false)
      expect(body.style.position).toBe('')
      drawer.destroy()
    }
  })

  it('keeps one lock per open drawer across updates', () => {
    const drawer = createDrawer({ id: 'update', content: 'Body' })
    drawer.setOpen(true)
    drawer.update({ content: 'New body' })
    drawer.update({ closeButton: true })
    expect(locked()).toBe(true)
    drawer.setOpen(false)
    expect(locked()).toBe(false)
  })

  it('releases the page after the last drawer, in any order', () => {
    const first = createDrawer({ id: 'first', content: 'First' })
    const second = createDrawer({ id: 'second', content: 'Second' })
    first.setOpen(true)
    second.setOpen(true)
    first.setOpen(false)
    expect(locked()).toBe(true)
    second.setOpen(false)
    expect(locked()).toBe(false)
  })

  it.each(['drawer', 'page'])('shares the lock with the page when the %s releases first', who => {
    const drawer = createDrawer({ id: 'shared', content: 'Body' })
    const release = lockScroll()
    drawer.setOpen(true)
    const releases = [() => drawer.setOpen(false), release]
    if (who === 'page') releases.reverse()

    releases[0]!()
    expect(locked()).toBe(true)
    releases[1]!()
    expect(locked()).toBe(false)
  })
})

describe('Safari body pin', () => {
  beforeEach(() => fakePlatform('safari'))

  it('restores before a fragment link scrolls and never overwrites its destination', () => {
    vi.useFakeTimers()
    try {
      const drawer = createDrawer({ id: 'fragment', content: 'Body' })
      drawer.setOpen(true)
      expect(body.style.position).toBe('fixed')
      drawer.setOpen(false)
      expect(body.style.position).toBe('')
      window.scrollTo(0, 5800)
      vi.runAllTimers()
      expect(window.scrollTo).toHaveBeenLastCalledWith(0, 5800)
    } finally {
      vi.useRealTimers()
    }
  })

  it('keeps the scrollbar width while the body is pinned', () => {
    html.getBoundingClientRect = () => new DOMRect(0, 0, locked() ? 1200 : 1185, 800)
    const drawer = createDrawer({ id: 'pin-gap', content: 'Body' })
    drawer.setOpen(true)
    expect(body.style.position).toBe('fixed')
    expect(html.style.getPropertyValue('--scroll-lock-gap')).toBe('15px')
    expect(body.style.paddingRight).toBe('15px')
  })

  it('locks without pinning when noBodyStyles is set', () => {
    const drawer = createDrawer({ id: 'no-body', content: 'Body', noBodyStyles: true })
    drawer.setOpen(true)
    expect(locked()).toBe(true)
    expect(body.style.position).toBe('')
  })

  it('leaves the pin to the parent of a nested drawer', () => {
    const drawer = createDrawer({ id: 'nested', content: 'Body', nested: true })
    drawer.setOpen(true)
    expect(locked()).toBe(true)
    expect(body.style.position).toBe('')
  })
})

describe('document scroll guards', () => {
  it('release once and restore the page settings', () => {
    html.style.scrollBehavior = 'smooth'
    const releaseBehavior = lockDocumentScrollBehavior()
    releaseBehavior()
    releaseBehavior()
    expect(html.style.scrollBehavior).toBe('smooth')

    const releaseRestoration = lockScrollRestoration()
    releaseRestoration()
    releaseRestoration()
  })

  it('do nothing without a document or history', () => {
    vi.stubGlobal('document', undefined)
    expect(lockDocumentScrollBehavior()).toBeTypeOf('function')
    vi.unstubAllGlobals()
    const history = vi
      .spyOn(window, 'history', 'get')
      .mockReturnValue(undefined as unknown as History)
    expect(lockScrollRestoration()).toBeTypeOf('function')
    history.mockRestore()
  })
})
