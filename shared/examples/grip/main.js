import { createDrawer } from '@samline/drawer'

const notes = {
  true: 'The bar shows that the panel moves. Drag it towards the edge it came from to close it.',
  false: 'The panel still closes when you drag it, but nothing tells you so. Try it.',
}

export const setup = root => {
  const panel = root.querySelector('template').content.firstElementChild.cloneNode(true)
  const handle = panel.querySelector('input')
  const note = panel.querySelector('[data-note]')
  note.textContent = notes.true

  const drawer = createDrawer({
    title: 'What the handle is for',
    content: panel,
    contentClassName: 'demo-drawer',
    overlayClassName: 'demo-overlay',
    showHandle: true,
    closeButton: true,
  })

  handle.addEventListener('change', () => {
    drawer.update({ showHandle: handle.checked })
    note.textContent = notes[handle.checked]
    root.querySelector('[data-status]').textContent =
      `Handle: ${handle.checked ? 'shown' : 'hidden'}`
  })

  root.querySelectorAll('[data-from]').forEach(button => {
    button.addEventListener('click', () => {
      drawer.update({ direction: button.dataset.from })
      drawer.setOpen(true)
    })
  })

  return drawer.destroy
}
