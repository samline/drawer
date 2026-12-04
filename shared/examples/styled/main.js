import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const card = root.querySelector('template').content.firstElementChild.cloneNode(true)

  card.querySelector('[data-join]').addEventListener('click', event => {
    const member = document.createElement('li')
    member.dataset.new = ''
    member.textContent = 'You'
    root.querySelector('.team').append(member)
    event.target.disabled = true
    event.target.textContent = 'You are in the team'
    drawer.setOpen(false)
  })

  const drawer = createDrawer({
    triggerElement: root.querySelector('[data-open]'),
    title: 'You are invited',
    content: card,
    contentClassName: 'demo-drawer demo-floating invitation',
    overlayClassName: 'demo-overlay',
    closeButton: true,
  })

  return drawer.destroy
}
