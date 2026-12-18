import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createDrawer, destroyDrawers } from '../src'
import { getFocusReturnTarget, trackPressedControls } from '../src/vanilla/dialog-focus'

// Safari does not focus a clicked button, and neither does a click
// dispatched in jsdom: both leave document.activeElement on <body>.
describe('focus return after a click', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    destroyDrawers()
    document.body.innerHTML = '<button id="opener" type="button">Open</button>'
  })

  afterEach(() => {
    destroyDrawers()
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  it('returns focus to the clicked control when the click left focus on body', () => {
    const opener = document.getElementById('opener')!
    const drawer = createDrawer({ title: 'Filters', content: 'Body' })
    opener.addEventListener('click', () => drawer.setOpen(true))

    opener.click()
    expect(document.activeElement).not.toBe(opener)
    drawer.setOpen(false)
    vi.runAllTimers()

    expect(document.activeElement).toBe(opener)
  })

  it('prefers the clicked button over its still-focused main region', () => {
    document.body.innerHTML = '<main tabindex="-1"><button>Open</button></main>'
    const opener = document.querySelector('button')!
    const drawer = createDrawer({ title: 'Filters', content: 'Body' })
    opener.addEventListener('click', () => drawer.setOpen(true))
    document.querySelector('main')!.focus()
    opener.click()
    drawer.setOpen(false)
    vi.runAllTimers()
    expect(document.activeElement).toBe(opener)
  })

  it('forgets the clicked control after the click', () => {
    const opener = document.getElementById('opener')!
    const release = trackPressedControls()

    opener.click()
    expect(getFocusReturnTarget()).toBe(opener)
    vi.runAllTimers()
    expect(getFocusReturnTarget()).toBeNull()

    release()
    release()
  })

  it('stops listening once the last drawer is destroyed', () => {
    const opener = document.getElementById('opener')!
    const remove = vi.spyOn(document, 'removeEventListener')
    const first = createDrawer({ title: 'First', content: 'Body' })
    const second = createDrawer({ title: 'Second', content: 'Body' })

    first.destroy()
    expect(remove).not.toHaveBeenCalledWith('click', expect.any(Function), true)
    second.destroy()
    expect(remove).toHaveBeenCalledWith('click', expect.any(Function), true)

    opener.click()
    expect(getFocusReturnTarget()).toBeNull()
    remove.mockRestore()
  })

  it('ignores a clicked control that left the document', () => {
    const opener = document.getElementById('opener')!
    const release = trackPressedControls()

    opener.click()
    opener.remove()
    expect(getFocusReturnTarget()).toBeNull()
    release()
  })
})
