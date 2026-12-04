import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const drawer = createDrawer({
    triggerElement: root.querySelector('#open-drawer'),
    title: 'Your first drawer',
    content: 'Drag it down, press Escape or click outside to close it.',
    contentClassName: 'demo-drawer',
    overlayClassName: 'demo-overlay',
    showHandle: true,
    closeButton: true,
  })

  return drawer.destroy
}
