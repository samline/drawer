import { expect, type Locator, type Page } from '@playwright/test'
import type { DemoPreset } from '../shared/i18n/translations/en/demo'

/** Open an example from its page. `root` is the preview stage or the copied page. */
export const openExample = async (preset: DemoPreset, root: Locator) => {
  if (preset === 'confirm') await root.getByLabel('Launch note').fill('A new date')
  await root.locator('[data-open]').click()
}

const button = (root: Locator | Page, name: string | RegExp) =>
  root.getByRole('button', { name, exact: typeof name === 'string' })

const slide = (input: Locator, value: number) => input.fill(String(value))

/** Use each example and check that the page changed because of its drawer. */
export const exampleSteps: Record<DemoPreset, (page: Page, root: Locator) => Promise<void>> = {
  bottom: async (page, root) => {
    await button(root, 'Add Notebook').click()
    await expect(button(root, 'View bag (2)')).toBeVisible()
    await openExample('bottom', root)
    const bag = page.getByRole('dialog', { name: 'Your bag' })
    await bag.getByRole('spinbutton').last().fill('2')
    await expect(bag.locator('[data-total]')).toHaveText('$68')
    await page.keyboard.press('Escape')
    await expect(button(root, 'View bag (3)')).toBeFocused()
  },
  top: async (page, root) => {
    await openExample('top', root)
    await page.getByRole('searchbox').fill('larger')
    await expect(page.locator('[data-command]:visible')).toHaveCount(1)
    await page.keyboard.press('Enter')
    await expect(root.locator('[data-page]')).toHaveAttribute('data-large', '')
  },
  left: async (page, root) => {
    await openExample('left', root)
    await button(page.getByRole('dialog'), /^Projects/).click()
    await expect(root.getByText('Spring catalog')).toBeVisible()
  },
  right: async (page, root) => {
    await button(root, 'Lamp').click()
    const details = page.getByRole('dialog', { name: 'Lamp' })
    await details.getByLabel('Moss').check()
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-drawer]')).toHaveCount(0)
    await expect(button(root, 'Lamp')).toHaveAttribute('data-color', '#3f7058')
    await button(root, 'Mug').click()
    await expect(page.getByRole('dialog', { name: 'Mug' }).getByLabel('Clay')).toBeChecked()
    await page.keyboard.press('Escape')
  },
  finder: async (page, root) => {
    await openExample('finder', root)
    const list = root.getByRole('dialog', { name: 'Stores' })
    await button(list, /^Old Town/).click()
    await expect(root.locator('.pin[aria-pressed="true"]')).toHaveText('Old Town')
    await button(list, 'Close').click()
  },
  chat: async (page, root) => {
    await openExample('chat', root)
    const field = page.getByLabel('Message')
    await expect(field).toBeFocused()
    await field.fill('When does it arrive?')
    await field.press('Enter')
    await page.keyboard.press('Escape')
    await button(root, 'Read the answer').click()
    await expect(page.getByRole('log')).toContainText('It arrives on Friday')
    await page.keyboard.press('Escape')
    await expect(button(root, 'Ask about it')).toBeVisible()
  },
  snaps: async (page, root) => {
    await openExample('snaps', root)
    const current = root.locator('[aria-current]')
    await expect(current).toHaveText('Next stop')
    await page.locator('[data-drawer-handle]').click()
    await expect(current).toHaveText('Whole day')
    await page.waitForTimeout(600)
    await page.locator('[data-drawer-handle]').click()
    await expect(current).toHaveText('With notes')
    await expect(page.getByRole('dialog').getByText('Table for six under Alex.')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(current).toHaveCount(0)
  },
  nested: async (page, root) => {
    await openExample('nested', root)
    await button(page, 'Change delivery').click()
    await page.getByLabel('Express delivery, $8').check()
    await button(page, 'Back to checkout').click()
    await expect(page.locator('[data-drawer]')).toHaveCount(1)
    await expect(page.locator('[data-drawer] [data-total]')).toHaveText('$58')
    await button(page, 'Place order').click()
    await expect(root.getByRole('status')).toHaveText('Order placed. Total: $58')
  },
  form: async (page, root) => {
    await openExample('form', root)
    const panel = page.locator('[data-drawer]:visible')
    await panel.getByLabel('Books').uncheck()
    await slide(panel.getByRole('slider'), 20)
    await button(panel, 'Show 2 products').click()
    await expect(root.locator('[data-type]:visible')).toHaveCount(2)
  },
  scroll: async (page, root) => {
    await expect(button(root, 'Book the studio')).toBeDisabled()
    await openExample('scroll', root)
    await expect(button(page, 'Scroll to the end to accept')).toBeDisabled()
    const panel = page.locator('.rules:visible')
    const rules = panel.getByRole('region', { name: 'House rules', exact: true })
    await expect(rules).toBeVisible()
    await rules.evaluate(async el => {
      await document.fonts.ready
      const dialog = el.closest('[role=dialog], dialog') ?? el
      await Promise.all(
        dialog
          .getAnimations({ subtree: true })
          .filter(a => a.effect?.getTiming().iterations !== Infinity)
          .map(a => a.finished.catch(() => {}))
      )
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    })
    const gap = () => rules.evaluate(el => el.scrollHeight - el.clientHeight - el.scrollTop)
    await expect.poll(gap).toBeGreaterThan(1)
    await rules.focus()
    await expect(rules).toBeFocused()
    await page.keyboard.press('End')
    await expect.poll(gap).toBeLessThanOrEqual(1)
    await expect
      .poll(() => panel.locator('progress').evaluate(el => (el as HTMLProgressElement).value))
      .toBeGreaterThan(0.98)
    await expect(button(panel, 'Accept the rules')).toBeEnabled()
    await button(panel, 'Accept the rules').click()
    await button(root, 'Book the studio').click()
    await expect(root.getByRole('status')).toHaveText('Studio booked for Friday at ten.')
  },
  nonmodal: async (page, root) => {
    await openExample('nonmodal', root)
    await slide(page.getByRole('slider', { name: 'Size' }), 100)
    await expect(button(root, 'Square')).toHaveAttribute('style', /--size: ?100/)
    await button(root, 'Circle').click()
    await expect(page.getByRole('dialog', { name: 'Circle' })).toBeVisible()
    await expect(page.getByLabel('Roundness')).toHaveValue('50')
    await button(page, 'Close').click()
  },
  grip: async (page, root) => {
    await openExample('grip', root)
    const handle = page.locator('[data-drawer-handle]')
    // Scope label resolution to the open panel instead of scanning every demo.
    const toggle = page.locator('[data-drawer]').getByLabel('Show the handle')
    await expect(handle).toBeVisible()
    await toggle.press('Space')
    await expect(handle).toHaveCount(0)
    await expect(toggle).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(root.locator('[data-status]')).toHaveText('Handle: hidden')
    await button(root, 'Open from the side').click()
    await expect(toggle).not.toBeChecked()
    await toggle.check()
    await expect(handle).toBeVisible()
    await expect(root.locator('[data-status]')).toHaveText('Handle: shown')
    await toggle.uncheck()
    await expect(toggle).not.toBeChecked()
    await expect(handle).toHaveCount(0)
    await expect(root.locator('[data-status]')).toHaveText('Handle: hidden')
    await page.keyboard.press('Escape')
  },
  handle: async (page, root) => {
    await openExample('handle', root)
    const dialog = page.getByRole('dialog')
    await dialog.evaluate(panel => Promise.all(panel.getAnimations().map(item => item.finished)))
    await expect(button(page, 'Use signature')).toBeDisabled()
    const pad = (await dialog.locator('.pad').boundingBox())!
    const before = await dialog.boundingBox()
    await page.mouse.move(pad.x + 30, pad.y + 10)
    await page.mouse.down()
    await page.mouse.move(pad.x + 60, pad.y + pad.height - 10, { steps: 5 })
    expect(await dialog.boundingBox()).toEqual(before)
    await page.mouse.up()
    await button(page, 'Use signature').click()
    await expect(root.locator('[data-signed]')).toHaveAttribute('d', /^M.+L/)
    await expect(root.getByText('Signed just now')).toBeVisible()
  },
  update: async (page, root) => {
    await openExample('update', root)
    await expect(page.getByRole('dialog').getByText('Asking the courier')).toBeVisible()
    await button(page, 'Try again').click()
    await expect(page.getByRole('dialog', { name: 'Arrives tomorrow' })).toBeVisible()
    await page.keyboard.press('Escape')
  },
  controlled: async (page, root) => {
    await openExample('controlled', root)
    const player = page.getByRole('dialog', { name: 'A quieter desk' })
    const top = () => player.evaluate(panel => panel.getBoundingClientRect().top)
    await expect.poll(top).toBeGreaterThan(400)
    await button(player, 'Expand').click()
    await expect.poll(top).toBeLessThan(2)
    await button(player, 'Shrink').click()
    await expect.poll(top).toBeGreaterThan(400)
    await button(root, /Paper, ink, patience/).click()
    await expect(page.getByRole('dialog', { name: 'Paper, ink, patience' })).toBeVisible()
    await button(page, 'Stop and close').click()
  },
  account: async (page, root) => {
    await openExample('account', root)
    const wide = page.viewportSize()!.width >= 768
    await expect(page.getByRole('dialog')).toHaveAttribute(
      'data-drawer-direction',
      wide ? 'right' : 'bottom'
    )
    await page.getByLabel('Name', { exact: true }).fill('Maya Chen')
    await expect(root.locator('[data-name]')).toHaveText('Maya Chen')
    const status = page.getByRole('combobox', { name: 'Status' })
    await expect(status).toHaveCSS('appearance', 'none')
    await expect(status).toHaveCSS('cursor', 'pointer')
    await expect(status).toHaveCSS('background-image', /linear-gradient/)
    await expect(status).toHaveCSS('padding-inline-end', '44px')
    await expect(status).toHaveCSS('background-position', /100% - 16px/)
    await status.selectOption({ label: 'In a meeting' })
    await expect(root.locator('[data-status]')).toHaveText('In a meeting')
    await page.keyboard.press('Escape')
  },
  actions: async (page, root) => {
    await button(root, 'Actions for Budget.xlsx').click()
    await button(page.getByRole('dialog', { name: 'Budget.xlsx' }), 'Delete').click()
    await expect(root.locator('[data-file]:visible')).toHaveCount(2)
    await expect(page.locator('[data-drawer]')).toHaveCount(0)
    await expect(button(root, 'Undo')).toBeFocused()
    await button(root, 'Undo').click()
    await expect(root.locator('[data-file]:visible')).toHaveCount(3)
  },
  confirm: async (page, root) => {
    await openExample('confirm', root)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeVisible()
    await button(page, 'Discard').click()
    await expect(root.getByLabel('Launch note')).toHaveValue(
      'The new collection goes live on Friday.'
    )
  },
  wizard: async (page, root) => {
    await openExample('wizard', root)
    await page.getByLabel('Midnight').check()
    await button(page, 'Continue').click()
    await page.getByLabel('Up to three letters').fill('am')
    await button(page, 'Back').click()
    await expect(page.getByLabel('Midnight')).toBeChecked()
    await button(page, 'Continue').click()
    await button(page, 'Finish').click()
    await expect(root.getByRole('status')).toHaveText('Midnight canvas, AM')
  },
  independent: async (page, root) => {
    await openExample('independent', root)
    await button(root, 'Activity (1)').click()
    const notes = page.getByRole('dialog', { name: 'Write a note' })
    const activity = page.getByRole('dialog', { name: 'Activity' })
    await notes.getByLabel('Note').fill('Check the photos')
    await button(notes, 'Add to activity').click()
    await expect(activity).toContainText('You: Check the photos')
    await button(notes, 'Close').click()
    await expect(notes).toHaveCount(0)
    await expect(activity).toBeVisible()
    await button(activity, 'Close').click()
  },
  styled: async (page, root) => {
    await openExample('styled', root)
    await button(page, 'Join the team').click()
    await expect(root.getByRole('listitem')).toHaveText(['Maya', 'Sam', 'Noor', 'You'])
  },
}
