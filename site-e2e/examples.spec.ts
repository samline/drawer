import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { presets, type DemoPreset } from '../shared/i18n/translations/en/demo'
import { exampleSteps, openExample } from './example-steps'

const names = Object.keys(presets) as DemoPreset[]

// A non-modal panel can stay open while the visitor tries other examples.
for (const open of ['nonmodal', 'controlled', 'independent'] as const) {
  for (const preset of names.filter(name => name !== open))
    test(`${open}: any example opened later covers it and can be closed ${preset}`, async ({
      page,
    }) => {
      test.setTimeout(120_000)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('examples/')
      // Examples renders all highlighted sources in the light DOM. Avoid walking
      // every syntax token looking for shadow roots on each assertion.
      const panels = page.locator(':light([data-drawer])')
      const stage = (preset: DemoPreset) =>
        page.locator(`:light([data-preset="${preset}"] [data-stage])`)
      await openExample(open, stage(open))
      await expect(panels).toHaveCount(1)
      {
        // From the keyboard: the open panel may cover the button.
        if (preset === 'confirm') await stage(preset).getByLabel('Launch note').fill('A new date')
        await stage(preset).locator('[data-open]').press('Enter')
        await expect(panels, preset).toHaveCount(2)
        // A drawer inside a part of the page comes earlier in the document.
        const top = (preset === 'finder' ? page.locator(':light(.finder)') : panels).last()
        const exit =
          preset === 'confirm'
            ? top.getByRole('button', { name: 'Discard' })
            : top.locator('[data-drawer-close]')
        const closing = await exit.elementHandle()
        await exit.click()
        await expect.poll(() => closing!.evaluate(el => el.isConnected)).toBe(false)
        await expect(panels, preset).toHaveCount(1)
      }
      // Verify the remaining panel is interactive after modal isolation ends.
      await expect(panels).toHaveAttribute('data-state', 'open')
      const close = panels.locator('[data-drawer-close]')
      await expect(close).toBeEnabled()
      await expect
        .poll(() => close.evaluate(button => !button.closest('[inert], [aria-hidden="true"]')))
        .toBe(true)
      await close.click()
      await expect(panels).toHaveCount(0)
    })
}

test('every Try it button works in a fresh example', async ({ page }) => {
  test.setTimeout(120_000)
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('examples/')
  const buttons = page.locator('package-site-demo [data-try]')
  expect(await buttons.count()).toBeGreaterThan(15)
  for (const button of await buttons.all()) {
    const example = button.locator('xpath=ancestor::package-site-demo')
    await expect(button).toBeEnabled()
    const before = await page.locator('body').innerText()
    await button.press('Enter')
    await expect.poll(() => page.locator('body').innerText()).not.toBe(before)
    await example.locator('[data-reset]').evaluate((reset: HTMLElement) => reset.click())
    await expect(page.locator('[data-drawer]')).toHaveCount(0)
  }
  expect(errors).toEqual([])
})

for (const preset of names) {
  test(`${preset}: changes the page and Reset brings it back`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('examples/')
    const example = page.locator(`package-site-demo[data-preset="${preset}"]`)
    const stage = example.locator('[data-stage]')
    const before = await stage.innerText()
    await exampleSteps[preset](page, stage)
    await expect(page.locator('[data-drawer]')).toHaveCount(0)
    await example.getByRole('button', { name: 'Reset', exact: true }).click()
    await expect.poll(() => stage.innerText()).toBe(before)
    await exampleSteps[preset](page, stage)
    expect(errors).toEqual([])
  })

  for (const [width, theme] of [
    [1280, 'light'],
    [320, 'dark'],
  ] as const)
    test(`${preset}: the open drawer is accessible and its handle is on the edge you drag ${width}`, async ({
      page,
    }) => {
      const axe = await readFile(
        new URL('../node_modules/axe-core/axe.min.js', import.meta.url),
        'utf8'
      )
      await page.emulateMedia({ reducedMotion: 'reduce' })
      {
        await page.setViewportSize({ width, height: 900 })
        await page.goto('examples/')
        await page.evaluate(theme => {
          document.documentElement.dataset.theme = theme
        }, theme)
        await openExample(preset, page.locator(`[data-preset="${preset}"] [data-stage]`))
        const dialog = page.getByRole('dialog')
        await expect(dialog).toBeVisible()
        const gaps = await dialog.evaluate(panel => {
          const handle = panel.querySelector('[data-drawer-handle]')
          if (!handle) return null
          const edge = panel.getBoundingClientRect()
          const grip = handle.getBoundingClientRect()
          const vertical = ['top', 'bottom'].includes(
            (panel as HTMLElement).dataset.drawerDirection!
          )
          const body = panel.querySelector('[data-drawer-body]')!
          const content = body.getBoundingClientRect()
          const { paddingLeft, paddingRight } = getComputedStyle(body)
          return {
            content: vertical
              ? Infinity
              : Math.max(
                  grip.left - content.right + parseFloat(paddingRight),
                  content.left + parseFloat(paddingLeft) - grip.right
                ),
            edge: {
              top: edge.bottom - grip.bottom,
              bottom: grip.top - edge.top,
              left: edge.right - grip.right,
              right: grip.left - edge.left,
            }[(panel as HTMLElement).dataset.drawerDirection!]!,
            center: vertical
              ? (grip.left + grip.right - edge.left - edge.right) / 2
              : (grip.top + grip.bottom - edge.top - edge.bottom) / 2,
          }
        })
        if (gaps) {
          expect(gaps.edge).toBeGreaterThanOrEqual(0)
          expect(gaps.edge).toBeLessThanOrEqual(20)
          expect(gaps.content, 'space between the handle and the content').toBeGreaterThanOrEqual(
            12
          )
          expect(Math.abs(gaps.center)).toBeLessThanOrEqual(1)
        }
        // Anything that scrolls must be content, not the space under it.
        await expect(dialog).toHaveCSS('overflow-y', 'visible')
        await page.addScriptTag({ content: axe })
        const violations = await page.evaluate(async () =>
          (
            await (window as any).axe.run(document, {
              runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
            })
          ).violations.map((item: any) => ({
            id: item.id,
            nodes: item.nodes.map((node: any) => node.target),
          }))
        )
        expect(violations, `${width} ${theme}`).toEqual([])
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width
        )
      }
    })
}

test('on a phone the shape you edit stays above its panel', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 })
  await page.goto('examples/')
  const stage = page.locator('[data-preset="nonmodal"] [data-stage]')
  for (const name of ['Square', 'Diamond', 'Circle']) {
    await stage.getByRole('button', { name }).click()
    const panel = page.getByRole('dialog', { name })
    await panel.evaluate(node => Promise.all(node.getAnimations().map(item => item.finished)))
    const top = (await panel.boundingBox())!.y
    const shape = (await stage.getByRole('button', { name }).boundingBox())!
    expect(shape.y + shape.height).toBeLessThan(top)
  }
})
