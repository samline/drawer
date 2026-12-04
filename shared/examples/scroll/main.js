import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const panel = root.querySelector('template').content.firstElementChild.cloneNode(true)
  const text = panel.querySelector('.rules-text')
  const accept = panel.querySelector('button')

  // Runs while reading, and when the text gets its size.
  const read = () => {
    const distance = text.scrollHeight - text.clientHeight
    const progress = distance > 1 ? text.scrollTop / distance : 1
    panel.querySelector('progress').value = progress
    if (text.clientHeight && progress > 0.98) {
      accept.disabled = false
      accept.textContent = 'Accept the rules'
    }
  }
  text.addEventListener('scroll', read)
  const resize = new ResizeObserver(read)
  resize.observe(text)

  accept.addEventListener('click', () => {
    root.querySelector('[data-book]').disabled = false
    root.querySelector('[data-status]').textContent = 'Rules accepted. You can book now.'
    drawer.setOpen(false)
  })
  root.querySelector('[data-book]').addEventListener('click', () => {
    root.querySelector('[data-status]').textContent = 'Studio booked for Friday at ten.'
  })

  const drawer = createDrawer({
    triggerElement: root.querySelector('[data-open]'),
    direction: 'right',
    title: 'House rules',
    content: panel,
    contentClassName: 'demo-drawer',
    overlayClassName: 'demo-overlay',
    showHandle: true,
    closeButton: true,
  })

  return () => {
    resize.disconnect()
    drawer.destroy()
  }
}
