// Each example lives in shared/examples/<key>/ and teaches one thing.
// `feature` names the option or method to look for in its code.
export const presets = {
  bottom: {
    title: 'Shopping bag',
    direction: 'bottom',
    feature: 'triggerElement',
    description:
      'Add products on the page and change quantities in the sheet. Both read the same bag, so they always agree.',
  },
  top: {
    title: 'Command palette',
    direction: 'top',
    feature: "direction: 'top'",
    description:
      'Search, move with the arrow keys and press Enter. Each command changes the document behind the panel.',
  },
  left: {
    title: 'App navigation',
    direction: 'left',
    feature: "direction: 'left'",
    description: 'Choose a section. The panel closes and the app shows it.',
  },
  right: {
    title: 'Product details',
    direction: 'right',
    feature: 'update()',
    description:
      'Three products share one drawer. It is filled with the product you choose, and the color you pick stays on the page.',
  },
  finder: {
    title: 'Inside a part of the page',
    direction: 'left',
    feature: 'container',
    description:
      'The list slides in from the left of the map and never leaves it. Choose a store in the list or on the map.',
  },
  chat: {
    title: 'Support chat',
    direction: 'right',
    feature: 'autoFocus',
    description:
      'The cursor is already in the message field. Close the panel after you write: the button tells you when the answer arrives.',
  },
  snaps: {
    title: 'A sheet with three sizes',
    direction: 'bottom',
    feature: 'snapPoints',
    description:
      'The sheet stops at three heights and shows more detail at each one: the next stop, the whole day, then your notes.',
  },
  nested: {
    title: 'A drawer on top of another',
    direction: 'bottom',
    feature: 'parentId',
    description:
      'Change the delivery without leaving the checkout. The total updates in the drawer underneath.',
  },
  form: {
    title: 'Product filters',
    direction: 'bottom',
    feature: 'setOpen(false)',
    description:
      'The button counts the results while you choose. Submit the form and the list on the page is filtered.',
  },
  scroll: {
    title: 'Read before you accept',
    direction: 'right',
    feature: 'scrolling content',
    description:
      'The text scrolls on its own while the title and the button stay in place. You can accept once you reach the end.',
  },
  nonmodal: {
    title: 'Edit the page while it is open',
    direction: 'right',
    feature: 'modal: false',
    description:
      'The panel does not block the page. Move the sliders, then select another shape without closing anything.',
  },
  grip: {
    title: 'With and without the handle',
    direction: 'bottom',
    feature: 'showHandle',
    description:
      'Turn the handle on and off while the panel is open. Dragging works either way; the handle is what tells people about it.',
  },
  handle: {
    title: 'Draw inside the sheet',
    direction: 'bottom',
    feature: 'handleOnly',
    description:
      'Drawing is also a drag. With handleOnly the sheet moves only from its handle, so you can sign in peace.',
  },
  update: {
    title: 'Loading, error and retry',
    direction: 'bottom',
    feature: 'update()',
    description:
      'The drawer opens at once and changes its content as the answer arrives, or when it fails.',
  },
  controlled: {
    title: 'Mini player',
    direction: 'bottom',
    feature: 'setActiveSnapPoint()',
    description:
      'Keep browsing with the small player open. A button expands it to the full screen, and dragging works too.',
  },
  account: {
    title: 'Side panel or bottom sheet',
    direction: 'right',
    feature: 'update({ direction })',
    description:
      'The same form opens from the side on a wide screen and from the bottom on a phone. Your profile changes while you type.',
  },
  actions: {
    title: 'Actions for a list',
    direction: 'bottom',
    feature: 'setOpen(true)',
    description:
      'One action sheet for every file. Star it, move it to the top, or delete it and undo.',
  },
  confirm: {
    title: 'A question that needs an answer',
    direction: 'bottom',
    feature: 'dismissible: false',
    description:
      'Edit the note and close it. Escape, the backdrop and dragging do nothing until you decide what happens to your changes.',
  },
  wizard: {
    title: 'Step by step',
    direction: 'bottom',
    feature: 'onClose',
    description:
      'Choose a color and your initials with a live preview. You can go back without losing anything.',
  },
  independent: {
    title: 'Two drawers at the same time',
    direction: 'left',
    feature: 'two controllers',
    description:
      'Open both, write a note and see it arrive in the other one. Each closes on its own.',
  },
  styled: {
    title: 'A completely different look',
    direction: 'bottom',
    feature: 'contentClassName',
    description: 'It is still a drawer: the CSS turns it into a card in the middle of the screen.',
  },
} as const

export type DemoPreset = keyof typeof presets

export const starter = {
  title: 'Your first drawer',
  direction: 'bottom',
  feature: 'createDrawer()',
  description: 'A button, a title and some text. Everything else is optional.',
} as const

const demo = {
  label: 'Drawer playground',
  tabs: [
    { id: 'bottom', label: 'Bottom sheet' },
    { id: 'right', label: 'Side panel' },
    { id: 'snaps', label: 'Snap points' },
    { id: 'nested', label: 'Nested flow' },
  ],
  samplesLabel: 'Try it',
  reset: 'Reset',
  frameworkLabel: 'Choose your framework',
  modeLabel: 'Choose a loading mode',
  esm: 'Package / ESM',
  cdn: 'HTML / CDN',
  noscript: 'Enable JavaScript to open the drawer. The code below works without this page.',
  openCode: 'Explore the code',
  copyComplete: 'Copy the complete example',
}
export default demo
