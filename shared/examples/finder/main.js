import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const map = root.querySelector('.map')
  const list = root.querySelector('template').content.firstElementChild.cloneNode(true)
  const stores = [...map.querySelectorAll('[data-store]'), ...list.querySelectorAll('[data-store]')]

  // The pin on the map and its row in the list are always selected together.
  const select = name => {
    stores.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.store === name)))
  }
  stores.forEach(item => item.addEventListener('click', () => select(item.dataset.store)))
  select('Harbor')

  const drawer = createDrawer({
    triggerElement: root.querySelector('[data-open]'),
    container: map,
    direction: 'left',
    modal: false,
    title: 'Stores',
    content: list,
    contentClassName: 'demo-drawer finder',
    showHandle: true,
    closeButton: true,
  })

  return drawer.destroy
}
