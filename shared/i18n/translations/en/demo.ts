// Each example lives in shared/examples/<key>/ and teaches one thing.
// `feature` names the option or method to look for in its code.
export const presets = {
  bottom: {
    title: 'Shopping bag',
    direction: 'bottom',
    feature: 'triggerElement',
    description:
      'Press Add on a product, then View bag. Change a quantity in the sheet and the button on the page follows.',
  },
  top: {
    title: 'Command palette',
    direction: 'top',
    feature: "direction: 'top'",
    description:
      'Press Commands and type “text”, or move with the arrow keys and press Enter. Each command changes the document behind the panel.',
  },
  left: {
    title: 'App navigation',
    direction: 'left',
    feature: "direction: 'left'",
    description: 'Press Menu and choose a section. The panel closes and the app shows it.',
  },
  right: {
    title: 'Product details',
    direction: 'right',
    feature: 'update()',
    description:
      'Three products share one drawer. Choose one, pick another color and close the panel: the color stays on the page.',
  },
  finder: {
    title: 'Inside a part of the page',
    direction: 'left',
    feature: 'container',
    description:
      'Press Stores: the list slides in from the left of the map and never leaves it. Choose a store in the list or on the map.',
  },
  chat: {
    title: 'Support chat',
    direction: 'right',
    feature: 'autoFocus',
    description:
      'Press Ask about it and write: the cursor is already in the field. Close the panel after you send, and the button tells you when the answer arrives.',
  },
  snaps: {
    title: 'A sheet with three sizes',
    direction: 'bottom',
    feature: 'snapPoints',
    description:
      'Press Open route, then drag the sheet up. It stops at three heights and shows more at each one: the next stop, the whole day, then your notes.',
  },
  nested: {
    title: 'A drawer on top of another',
    direction: 'bottom',
    feature: 'parentId',
    description:
      'Press Check out, then Change delivery. The second drawer opens on top, and the total changes in the one underneath.',
  },
  form: {
    title: 'Product filters',
    direction: 'bottom',
    feature: 'setOpen(false)',
    description:
      'Press Filter and choose. The button counts the results; press it and the list on the page is filtered.',
  },
  scroll: {
    title: 'Read before you accept',
    direction: 'right',
    feature: 'scrolling content',
    description:
      'Press Read the rules. The text scrolls on its own while the title and the button stay in place, and you can accept once you reach the end.',
  },
  nonmodal: {
    title: 'Edit the page while it is open',
    direction: 'right',
    feature: 'modal: false',
    description:
      'The panel does not block the page. Choose a shape, move the sliders, then choose another shape without closing anything.',
  },
  grip: {
    title: 'With and without the handle',
    direction: 'bottom',
    feature: 'showHandle',
    description:
      'Open the panel and turn its handle on and off. Dragging works either way; the handle is what tells people about it.',
  },
  handle: {
    title: 'Draw inside the sheet',
    direction: 'bottom',
    feature: 'handleOnly',
    description:
      'Press Sign and draw your signature. Drawing is also a drag, so with handleOnly the sheet moves only from its handle.',
  },
  update: {
    title: 'Loading, error and retry',
    direction: 'bottom',
    feature: 'update()',
    description:
      'Press Track order. The drawer opens at once and changes its content when the answer fails, and again when you retry.',
  },
  controlled: {
    title: 'Mini player',
    direction: 'bottom',
    feature: 'setActiveSnapPoint()',
    description:
      'Choose an episode and keep browsing with the small player open. Press Expand, or drag the player up, to fill the screen.',
  },
  account: {
    title: 'Side panel or bottom sheet',
    direction: 'right',
    feature: 'update({ direction })',
    description:
      'Press Edit profile and type. The form opens from the side on a wide screen and from the bottom on a phone.',
  },
  actions: {
    title: 'Actions for a list',
    direction: 'bottom',
    feature: 'setOpen(true)',
    description:
      'Press Actions on any file. One sheet serves them all: star the file, move it to the top, or delete it and undo.',
  },
  confirm: {
    title: 'A question that needs an answer',
    direction: 'bottom',
    feature: 'dismissible: false',
    description:
      'Change the note and press Close note. Escape, the backdrop and dragging do nothing until you decide what happens to your changes.',
  },
  wizard: {
    title: 'Step by step',
    direction: 'bottom',
    feature: 'onClose',
    description:
      'Press Make it yours, choose a color and add your initials. You can go back without losing anything.',
  },
  independent: {
    title: 'Two drawers at the same time',
    direction: 'left',
    feature: 'two controllers',
    description:
      'Open both panels, write a note in one and see it arrive in the other. Each closes on its own.',
  },
  styled: {
    title: 'A completely different look',
    direction: 'bottom',
    feature: 'contentClassName',
    description:
      'Press Open invitation. It is still a drawer: the CSS turns it into a card in the middle of the screen.',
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
