import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const clone = name =>
    root.querySelector(`template[${name}]`).content.firstElementChild.cloneNode(true)
  const form = clone('data-note')
  const activity = clone('data-log')

  form.addEventListener('submit', event => {
    event.preventDefault()
    const entry = document.createElement('li')
    entry.textContent = `You: ${form.elements.note.value}`
    activity.prepend(entry)
    root.querySelector('[data-count]').textContent = activity.children.length
    form.reset()
  })

  // No parentId and no modal: each drawer opens and closes on its own.
  const look = {
    modal: false,
    closeButton: true,
    contentClassName: 'demo-drawer demo-floating floating',
    // On a phone, keep both buttons visible beside the panel.
    onOpenChange: open => {
      if (open) root.querySelector('.two-panels').scrollIntoView({ block: 'nearest' })
    },
  }
  const notes = createDrawer({
    ...look,
    triggerElement: root.querySelector('[data-open]'),
    direction: 'left',
    title: 'Write a note',
    content: form,
  })
  const log = createDrawer({
    ...look,
    triggerElement: root.querySelector('[data-open-log]'),
    direction: 'right',
    title: 'Activity',
    content: activity,
  })

  return () => {
    notes.destroy()
    log.destroy()
  }
}
