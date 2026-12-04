import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const panel = root.querySelector('template').content.firstElementChild.cloneNode(true)
  const list = root.querySelector('.files')
  const status = root.querySelector('[data-status]')
  const undo = root.querySelector('[data-undo]')
  let file

  const drawer = createDrawer({
    content: panel,
    contentClassName: 'demo-drawer',
    overlayClassName: 'demo-overlay',
    showHandle: true,
    closeButton: true,
  })

  list.addEventListener('click', event => {
    if (!event.target.closest('button')) return
    file = event.target.closest('[data-file]')
    drawer.update({ title: file.dataset.file })
    drawer.setOpen(true)
  })

  const actions = {
    star: () => {
      file.toggleAttribute('data-starred')
      status.textContent = ''
    },
    top: () => {
      list.prepend(file)
      status.textContent = `${file.dataset.file} is now first.`
    },
    delete: () => {
      file.hidden = true
      status.textContent = `${file.dataset.file} deleted.`
    },
  }

  panel.addEventListener('click', event => {
    const action = event.target.dataset.action
    if (!action) return
    actions[action]()
    undo.hidden = action !== 'delete'
    drawer.setOpen(false)
    // The button that opened the sheet left with its file.
    if (action === 'delete') undo.focus()
  })

  undo.addEventListener('click', () => {
    file.hidden = false
    undo.hidden = true
    status.textContent = `${file.dataset.file} is back.`
    file.querySelector('button').focus()
  })

  return drawer.destroy
}
