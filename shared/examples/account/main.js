import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const form = root.querySelector('template').content.firstElementChild.cloneNode(true)

  form.addEventListener('submit', event => {
    event.preventDefault()
    drawer.setOpen(false)
  })
  form.addEventListener('input', () => {
    const name = form.elements.name.value.trim() || 'No name'
    root.querySelector('[data-name]').textContent = name
    root.querySelector('[data-initial]').textContent = name[0].toUpperCase()
    root.querySelector('[data-status]').textContent = form.elements.status.value
  })

  // A side panel on wide screens and a bottom sheet on phones.
  const phone = matchMedia('(width < 48rem)')
  const direction = () => (phone.matches ? 'bottom' : 'right')

  const drawer = createDrawer({
    triggerElement: root.querySelector('[data-open]'),
    direction: direction(),
    title: 'Edit profile',
    content: form,
    contentClassName: 'demo-drawer',
    overlayClassName: 'demo-overlay',
    showHandle: true,
    closeButton: true,
  })

  const turn = () => drawer.update({ direction: direction() })
  phone.addEventListener('change', turn)

  return () => {
    phone.removeEventListener('change', turn)
    drawer.destroy()
  }
}
