import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const panel = root.querySelector('template').content.firstElementChild.cloneNode(true)
  const links = panel.querySelectorAll('[data-go]')

  links.forEach(link => {
    link.addEventListener('click', () => {
      const name = link.dataset.go
      links.forEach(item => item.removeAttribute('aria-current'))
      link.setAttribute('aria-current', 'true')
      root.querySelector('[data-heading]').textContent = name
      root.querySelectorAll('[data-view]').forEach(view => {
        view.hidden = view.dataset.view !== name
      })
      drawer.setOpen(false)
    })
  })

  const drawer = createDrawer({
    triggerElement: root.querySelector('[data-open]'),
    direction: 'left',
    title: 'Studio',
    content: panel,
    contentClassName: 'demo-drawer',
    overlayClassName: 'demo-overlay',
    showHandle: true,
    closeButton: true,
  })

  return drawer.destroy
}
