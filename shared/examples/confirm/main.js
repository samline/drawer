import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const panel = root.querySelector('template').content.firstElementChild.cloneNode(true)
  const note = root.querySelector('textarea')
  const status = root.querySelector('[data-status]')
  let saved = note.value

  const drawer = createDrawer({
    title: 'Save your changes?',
    content: panel,
    // Escape, the backdrop and dragging do nothing: the question needs an answer.
    dismissible: false,
    contentClassName: 'demo-drawer question',
    overlayClassName: 'demo-overlay',
    autoFocus: true,
  })

  root.querySelector('[data-open]').addEventListener('click', () => {
    if (note.value === saved) status.textContent = 'Nothing to save. Note closed.'
    else drawer.setOpen(true)
  })

  const answers = {
    save: () => {
      saved = note.value
      return 'Saved and closed.'
    },
    discard: () => {
      note.value = saved
      return 'Changes discarded.'
    },
    stay: () => 'Still editing.',
  }

  panel.addEventListener('click', event => {
    const answer = event.target.dataset.answer
    if (!answer) return
    status.textContent = answers[answer]()
    drawer.setOpen(false)
  })

  return drawer.destroy
}
