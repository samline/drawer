import { fileURLToPath } from 'node:url'
import { expect, test } from './fixtures'

// The 6.0.0 bundle name; dist/browser/global.global.js stays as an identical alias.
const bundle = 'global'
const styles = fileURLToPath(new URL('../../dist/style.css', import.meta.url))

const markup = `
  <style>
    .drawer-overlay { position: fixed; inset: 0; z-index: 100; background: rgb(0 0 0 / 45%); }
    .drawer-panel { position: fixed; bottom: 0; left: 0; right: 0; z-index: 100; padding: 1.5rem; background: white; }
  </style>
  <button id="open" type="button" aria-haspopup="dialog">Open filters</button>
`

test('the CDN bundle exposes window.Drawer and opens from its trigger', async ({ load }) => {
  const page = await load(markup, bundle)
  await page.addStyleTag({ path: styles })
  expect(await page.evaluate(() => typeof (window as any).Drawer?.createDrawer)).toBe('function')

  await page.evaluate(() => {
    ;(window as any).drawer = (window as any).Drawer.createDrawer({
      triggerElement: document.getElementById('open'),
      title: 'Filters',
      content: 'Choose what you want to see.',
      contentClassName: 'drawer-panel',
      overlayClassName: 'drawer-overlay',
      closeButton: { icon: '×', ariaLabel: 'Close filters' },
      autoFocus: true,
    })
  })

  // Keyboard activation: WebKit, like Safari, does not focus a clicked button.
  await page.focus('#open')
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Filters' })
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('Choose what you want to see.')

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.locator('#open')).toBeFocused()
})

// Safari and WebKit leave focus on <body> when a button is clicked; closing
// must still return focus to the control that opened the drawer.
test('closing a drawer opened with a click returns focus to the clicked control', async ({
  load,
}) => {
  const page = await load(
    `${markup}<button id="app" type="button">Open from the app</button>`,
    bundle
  )
  await page.addStyleTag({ path: styles })
  await page.evaluate(() => {
    const { createDrawer } = (window as any).Drawer
    ;(window as any).filters = createDrawer({
      triggerElement: document.getElementById('open'),
      title: 'Filters',
      content: 'Choose what you want to see.',
      contentClassName: 'drawer-panel',
      overlayClassName: 'drawer-overlay',
      closeButton: { icon: '×', ariaLabel: 'Close filters' },
    })
    const app = createDrawer({
      title: 'Settings',
      content: 'Change your settings.',
      contentClassName: 'drawer-panel',
      overlayClassName: 'drawer-overlay',
      closeButton: { icon: '×', ariaLabel: 'Close settings' },
    })
    document.getElementById('app')!.addEventListener('click', () => app.setOpen(true))
  })

  for (const [opener, name, close] of [
    ['#open', 'Filters', 'Close filters'],
    ['#app', 'Settings', 'Close settings'],
  ]) {
    for (const closeWith of ['button', 'Escape']) {
      await page.click(opener)
      const dialog = page.getByRole('dialog', { name })
      await expect(dialog).toBeVisible()
      if (closeWith === 'Escape') await page.keyboard.press('Escape')
      else await page.getByRole('button', { name: close }).click()
      await expect(dialog).toBeHidden()
      await expect(page.locator(opener), `${opener} after ${closeWith}`).toBeFocused()
    }
  }
})

test('the controller opens, updates, closes and destroys idempotently', async ({ load }) => {
  const page = await load(markup, bundle)
  await page.addStyleTag({ path: styles })
  await page.evaluate(() => {
    ;(window as any).drawer = (window as any).Drawer.createDrawer({
      title: 'Cart',
      content: 'Empty',
      contentClassName: 'drawer-panel',
      overlayClassName: 'drawer-overlay',
      closeButton: { icon: '×', ariaLabel: 'Close cart' },
    })
    ;(window as any).drawer.setOpen(true)
  })
  const dialog = page.getByRole('dialog', { name: 'Cart' })
  await expect(dialog).toBeVisible()

  await page.evaluate(() => (window as any).drawer.update({ content: 'Two items' }))
  await expect(dialog).toContainText('Two items')

  await page.getByRole('button', { name: 'Close cart' }).click()
  await expect(dialog).toBeHidden()

  await page.evaluate(() => {
    ;(window as any).drawer.destroy()
    ;(window as any).drawer.destroy()
  })
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('reduced motion keeps only a short overlay fade and still closes', async ({ load }) => {
  const page = await load(markup, bundle)
  await page.addStyleTag({ path: styles })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.evaluate(() => {
    ;(window as any).drawer = (window as any).Drawer.createDrawer({
      title: 'Calm',
      content: 'No movement',
      contentClassName: 'drawer-panel',
      overlayClassName: 'drawer-overlay',
      closeButton: { icon: '×', ariaLabel: 'Close calm' },
    })
    ;(window as any).drawer.setOpen(true)
  })
  const dialog = page.getByRole('dialog', { name: 'Calm' })
  await expect(dialog).toBeVisible()
  const overlay = page.locator('[data-drawer-overlay]')
  await expect(overlay).toHaveCSS('transition-duration', '0.15s')
  await expect(overlay).toHaveCSS('transition-property', 'opacity')
  await expect(dialog).toHaveCSS('transition-property', 'none')
  await expect(dialog).toHaveCSS('animation-name', 'none')
  // A drag writes inline `transition: none` so the fade tracks the finger;
  // the reduced-motion fade must not override it.
  await overlay.evaluate(element => ((element as HTMLElement).style.transition = 'none'))
  await expect(overlay).toHaveCSS('transition-property', 'none')
  await overlay.evaluate(element => ((element as HTMLElement).style.transition = ''))

  await page.evaluate(() => (window as any).drawer.setOpen(false))
  await expect(dialog).toBeHidden()
  await expect(page.locator('[data-drawer-overlay]')).toHaveCount(0)
})

for (const direction of ['left', 'right'] as const) {
  test(`a ${direction} drawer keeps its handle on the inner edge and out of the layout`, async ({
    load,
  }) => {
    const page = await load(
      `<style>
        .side { position: fixed; inset-block: 0; ${direction}: 0; width: 20rem; box-sizing: border-box; display: flex; flex-direction: column; padding: 1.5rem; background: white; }
      </style>`,
      bundle
    )
    await page.addStyleTag({ path: styles })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.evaluate(direction => {
      ;(window as any).Drawer.createDrawer({
        direction,
        title: 'Menu',
        content: 'Short content',
        contentClassName: 'side',
        showHandle: true,
      }).setOpen(true)
    }, direction)

    const panel = (await page.locator('[data-drawer]').boundingBox())!
    const handle = (await page.locator('[data-drawer-handle]').boundingBox())!
    const body = (await page.locator('[data-drawer-body]').boundingBox())!
    expect(handle.height).toBeGreaterThan(handle.width)
    expect(handle.y + handle.height / 2).toBeCloseTo(panel.y + panel.height / 2, 0)
    const gap =
      direction === 'left' ? panel.x + panel.width - (handle.x + handle.width) : handle.x - panel.x
    expect(gap).toBeGreaterThanOrEqual(0)
    expect(gap).toBeLessThanOrEqual(16)
    // The content starts at the panel's padding, not below the handle.
    expect(body.y - panel.y).toBeCloseTo(24, 0)
  })
}

test('the drawer opened last covers the ones already open, whatever the creation order', async ({
  load,
}) => {
  const page = await load(markup, bundle)
  await page.addStyleTag({ path: styles })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.evaluate(() => {
    const create = (title: string, modal: boolean) =>
      (window as any).Drawer.createDrawer({
        title,
        modal,
        contentClassName: 'drawer-panel',
        overlayClassName: 'drawer-overlay',
        closeButton: true,
      })
    const rules = create('Rules', true)
    const inspector = create('Inspector', false)
    inspector.setOpen(true)
    rules.setOpen(true)
  })
  const rules = page.getByRole('dialog', { name: 'Rules' })
  const inspector = page.getByRole('dialog', { name: 'Inspector' })
  // Both panels share the same place: a click reaches the top one.
  await rules.getByRole('button', { name: 'Close' }).click()
  await expect(rules).toHaveCount(0)
  await inspector.getByRole('button', { name: 'Close' }).click()
  await expect(inspector).toHaveCount(0)
})

for (const modal of [true, false]) {
  test(`changing an option while open keeps the focus (modal: ${modal})`, async ({ load }) => {
    const page = await load(markup, bundle)
    await page.addStyleTag({ path: styles })
    await page.evaluate(modal => {
      const toggle = document.createElement('input')
      toggle.type = 'checkbox'
      const drawer = (window as any).Drawer.createDrawer({
        modal,
        title: 'Options',
        content: toggle,
        contentClassName: 'drawer-panel',
      })
      toggle.addEventListener('change', () => drawer.update({ showHandle: toggle.checked }))
      drawer.setOpen(true)
    }, modal)
    const toggle = page.getByRole('checkbox')
    await toggle.focus()
    await page.keyboard.press('Space')
    await expect(page.locator('[data-drawer-handle]')).toHaveCount(1)
    await expect(toggle).toBeFocused()
  })
}

test('an update keeps an open drawer still, and a new size wins over the opening one', async ({
  load,
}) => {
  const page = await load(markup, bundle)
  await page.addStyleTag({ path: styles })
  const top = () =>
    page.locator('[data-drawer]').evaluate(panel => panel.getBoundingClientRect().top)
  await page.evaluate(() => {
    ;(window as any).drawer = (window as any).Drawer.createDrawer({
      title: 'Cart',
      content: 'Empty',
      contentClassName: 'drawer-panel',
    })
    ;(window as any).drawer.setOpen(true)
  })
  await page.waitForTimeout(700)
  const rest = await top()
  const moved = await page.evaluate(async () => {
    ;(window as any).drawer.update({ title: 'Your cart' })
    const tops = new Set<number>()
    for (let frame = 0; frame < 10; frame++) {
      await new Promise(requestAnimationFrame)
      tops.add(document.querySelector('[data-drawer]')!.getBoundingClientRect().top)
    }
    return [...tops]
  })
  expect(moved).toEqual([rest])

  // Open a snap drawer and ask for its full size before the first frame.
  const first = await page.evaluate(async () => {
    ;(window as any).drawer.destroy()
    const player = (window as any).Drawer.createDrawer({
      title: 'Player',
      snapPoints: ['200px', 1],
      activeSnapPoint: '200px',
      contentClassName: 'drawer-panel',
    })
    player.setOpen(true)
    player.setActiveSnapPoint(1)
    await new Promise(requestAnimationFrame)
    const panel = document.querySelector('[data-drawer]')!
    return innerHeight - panel.getBoundingClientRect().top
  })
  expect(first).toBeLessThan(60)
  await expect
    .poll(() =>
      page
        .locator('[data-drawer]')
        .evaluate(panel => new DOMMatrix(getComputedStyle(panel).transform).f)
    )
    .toBe(0)
})

test('a drawer created open appears in place, and a new direction enters from its side', async ({
  load,
}) => {
  const page = await load(
    `${markup}<style>
      [data-drawer-direction='right'] { inset: 0 0 0 auto; width: 20rem; }
    </style>`,
    bundle
  )
  await page.addStyleTag({ path: styles })
  const offsets = await page.evaluate(async () => {
    const drawer = (window as any).Drawer.createDrawer({
      title: 'Cart',
      content: 'Empty',
      contentClassName: 'drawer-panel',
      defaultOpen: true,
    })
    const offset = (axis: 'm41' | 'm42') =>
      new DOMMatrix(getComputedStyle(document.querySelector('[data-drawer]')!).transform)[axis]
    const created: number[] = []
    for (let frame = 0; frame < 5; frame++) {
      await new Promise(requestAnimationFrame)
      created.push(offset('m42'))
    }
    drawer.update({ direction: 'right' })
    await new Promise(requestAnimationFrame)
    return { created, turned: offset('m41') }
  })
  expect(new Set(offsets.created)).toEqual(new Set([0]))
  expect(offsets.turned).toBeGreaterThan(100)
})

test('content passed as an element keeps its state between opens', async ({ load }) => {
  const page = await load(markup, bundle)
  await page.addStyleTag({ path: styles })
  await page.evaluate(() => {
    const content = document.createElement('label')
    content.innerHTML = 'Date <input />'
    ;(window as any).drawer = (window as any).Drawer.createDrawer({
      title: 'Choose a date',
      content,
      contentClassName: 'drawer-panel',
    })
    ;(window as any).drawer.setOpen(true)
  })
  await page.getByLabel('Date', { exact: true }).fill('24 December')
  await page.evaluate(() => (window as any).drawer.setOpen(false))
  await expect(page.locator('[data-drawer]')).toHaveCount(0)
  await page.evaluate(() => (window as any).drawer.setOpen(true))
  await expect(page.getByLabel('Date', { exact: true })).toHaveValue('24 December')
})

test('a content function restores the value of a page field on every open', async ({ load }) => {
  const page = await load(markup, bundle)
  await page.addStyleTag({ path: styles })
  await page.evaluate(() => {
    const field = document.createElement('input')
    field.id = 'saved'
    document.body.append(field)
    const drawer = ((window as any).drawer = (window as any).Drawer.createDrawer({
      title: 'Choose a date',
      contentClassName: 'drawer-panel',
      content: () => {
        const input = document.createElement('input')
        input.setAttribute('aria-label', 'Date')
        input.value = field.value
        input.addEventListener('change', () => {
          field.value = input.value
          drawer.setOpen(false)
        })
        return input
      },
    }))
  })
  const input = page.getByLabel('Date', { exact: true })
  const open = () => page.evaluate(() => (window as any).drawer.setOpen(true))
  await open()
  await input.fill('24 December')
  await input.press('Enter')
  await expect(page.locator('[data-drawer]')).toHaveCount(0)
  await open()
  await expect(input).toHaveValue('24 December')
  await page.evaluate(() => (window as any).drawer.setOpen(false))
  await expect(page.locator('[data-drawer]')).toHaveCount(0)
  await page.evaluate(() => ((document.querySelector('#saved') as HTMLInputElement).value = ''))
  await open()
  await expect(input).toHaveValue('')
})
