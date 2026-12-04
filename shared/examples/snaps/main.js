import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const route = root.querySelector('template').content.firstElementChild.cloneNode(true)
  const sizes = root.querySelectorAll('[data-size]')

  // Show more of the route as the sheet grows.
  const show = size => {
    if (size) route.dataset.size = size
    sizes.forEach(item => {
      if (item.dataset.size === String(size)) item.setAttribute('aria-current', 'true')
      else item.removeAttribute('aria-current')
    })
  }

  const drawer = createDrawer({
    triggerElement: root.querySelector('[data-open]'),
    title: 'Your route',
    content: route,
    snapPoints: [0.3, 0.6, 1],
    activeSnapPoint: 0.3,
    contentClassName: 'demo-drawer',
    overlayClassName: 'demo-overlay',
    showHandle: true,
    closeButton: true,
    onOpenChange: open => show(open ? 0.3 : null),
    onActiveSnapPointChange: size => {
      if (drawer.getSnapshot().state.isOpen) show(size)
    },
  })

  return drawer.destroy
}
