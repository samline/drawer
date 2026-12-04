import type { ExampleName } from './demo-source'

// The Try it bar: each button shows one case in a fresh example. This belongs
// to the gallery; copied files never include it.
type Try = (stage: HTMLElement) => void

const press = (scope: ParentNode, selector: string) =>
  scope.querySelector<HTMLElement>(selector)?.click()

/** Open the example and return its panel. */
const open = (stage: HTMLElement, selector = '[data-open]') => {
  press(stage, selector)
  return [...document.querySelectorAll<HTMLElement>('[data-drawer]')].at(-1)!
}

const fill = (scope: ParentNode, selector: string, value: string) => {
  const field = scope.querySelector<HTMLInputElement>(selector)!
  field.value = value
  field.dispatchEvent(new Event('input', { bubbles: true }))
}

/** Use the panel once the visitor has seen it, if it is still there. */
const later = (panel: HTMLElement, selector: string) => {
  setTimeout(() => {
    if (panel.isConnected) press(panel, selector)
  }, 900)
}

export const tries: Partial<Record<ExampleName, Record<string, Try>>> = {
  bottom: {
    'Full bag': stage => {
      for (const add of stage.querySelectorAll<HTMLElement>('[data-add]')) add.click()
      open(stage)
    },
  },
  top: {
    'Search “text”': stage => fill(open(stage), 'input', 'text'),
    'No results': stage => fill(open(stage), 'input', 'print'),
  },
  left: { 'Open projects': stage => later(open(stage), '[data-go="Projects"]') },
  right: {
    'Moss vase': stage => press(open(stage, '[data-product="Vase"]'), 'input[value="#3f7058"]'),
  },
  finder: {
    'Old Town': stage => press(open(stage), '[data-store="Old Town"]'),
  },
  chat: {
    'Ask when it arrives': stage => {
      const panel = open(stage)
      fill(panel, 'input', 'When does it arrive?')
      press(panel, 'form button')
    },
  },
  snaps: {
    'Whole day': stage => press(open(stage), '[data-drawer-handle]'),
  },
  nested: { 'Both drawers': stage => press(open(stage), '[data-change]') },
  form: {
    'Only tools': stage => {
      const panel = open(stage)
      press(panel, '[value="Books"]')
      press(panel, '[value="Paper"]')
    },
  },
  scroll: {
    'Read to the end': stage => {
      open(stage).querySelector('.rules-text')!.scrollTop = 1e6
    },
  },
  nonmodal: { 'Edit the diamond': stage => void open(stage, '[data-shape="Diamond"]') },
  grip: { 'Without the handle': stage => press(open(stage), 'input') },
  controlled: { 'Full size': stage => press(open(stage), '[data-size]') },
  account: { 'Long name': stage => fill(open(stage), 'input', 'Maximiliana Featherstonehaugh') },
  actions: {
    'Delete a file': stage => later(open(stage), '[data-action="delete"]'),
  },
  confirm: {
    'Unsaved changes': stage => {
      fill(stage, 'textarea', 'The new collection goes live on Monday.')
      open(stage)
    },
    'Nothing to save': stage => press(stage, '[data-open]'),
  },
  wizard: {
    'Midnight, step two': stage => {
      const panel = open(stage)
      press(panel, '[value="Midnight"]')
      press(panel, 'button:not([type])')
    },
  },
  independent: {
    'Both panels': stage => {
      open(stage)
      open(stage, '[data-open-log]')
    },
  },
}
