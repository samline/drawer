import { expect, test } from './fixtures'

// Playwright hides scrollbars in headless Chromium; the lock needs a real one.
// The stable cases only differ from auto with classic scrollbars, as on Linux CI:
// macOS overlay scrollbars ignore the gutter. test/scroll-lock.test.ts covers the kept width.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } })

for (const gutter of ['auto', 'stable', 'stable both-edges']) {
  test(`opening a modal drawer keeps the page in place with scrollbar-gutter: ${gutter}`, async ({
    load,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'Only Chromium can show classic scrollbars here')
    const page = await load(
      `<style>
        html { scrollbar-gutter: ${gutter}; }
        ::-webkit-scrollbar { width: 15px; background: #ccc; }
      </style>
      <main id="content" style="height: 3000px">Page</main>`,
      'global'
    )
    const content = page.locator('#content')
    const before = await content.boundingBox()
    // Guard against a vacuous pass: a scrollbar must take up space.
    expect(await page.evaluate(() => innerWidth - document.documentElement.clientWidth)).toBe(15)

    await page.evaluate(() => {
      ;(window as any).drawer = (window as any).Drawer.createDrawer({
        title: 'Filters',
        content: 'Choose what you want to see.',
      })
      ;(window as any).drawer.setOpen(true)
    })
    await expect(page.getByRole('dialog', { name: 'Filters' })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('data-scroll-lock-state', 'locked')
    expect(await content.boundingBox()).toEqual(before)

    await page.evaluate(() => (window as any).drawer.setOpen(false))
    await expect(page.locator('html')).not.toHaveAttribute('data-scroll-lock-state')
    expect(await content.boundingBox()).toEqual(before)
  })
}
