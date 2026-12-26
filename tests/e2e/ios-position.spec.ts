import { expect, test } from './fixtures'

// A drawer that starts open does not pin <body>; one opened later does. Closing
// them in the order they opened hands the page from one iOS effect to the other.
for (const order of ['first', 'last']) {
  test(`keeps the page still on iPhone when the ${order} of two drawers closes first`, async ({
    load,
  }) => {
    const page = await load('<main id="content" style="height: 3000px">Page</main>', 'global')
    const top = () =>
      page.evaluate(() =>
        Math.round(document.getElementById('content')!.getBoundingClientRect().top)
      )
    await page.evaluate(() => {
      const fake = (key: string, value: string) =>
        Object.defineProperty(navigator, key, { configurable: true, value })
      fake('platform', 'iPhone')
      fake('userAgent', 'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Version/26.0 Safari/604.1')
      window.scrollTo(0, 1000)
      const { createDrawer } = (window as any).Drawer
      const first = createDrawer({ id: 'first', open: true, title: 'First', content: 'A' })
      const last = createDrawer({ id: 'last', title: 'Last', content: 'B' })
      last.setOpen(true)
      Object.assign(window, { drawers: { first, last } })
    })
    await expect(page.getByRole('dialog', { name: 'Last' })).toBeVisible()
    expect(await page.evaluate(() => getComputedStyle(document.body).position)).toBe('fixed')
    expect(await top()).toBe(-1000)

    for (const id of [order, order === 'first' ? 'last' : 'first']) {
      await page.evaluate(id => (window as any).drawers[id].setOpen(false), id)
      await page.waitForTimeout(700)
      expect(await top()).toBe(-1000)
    }
    expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(1000)
  })
}
