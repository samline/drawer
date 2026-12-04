import { createDrawer } from '@samline/drawer'

const answers = ['It arrives on Friday, before noon.', 'Yes, you can return it for 30 days.']

export const setup = root => {
  const panel = root.querySelector('template').content.firstElementChild.cloneNode(true)
  const chat = panel.querySelector('.chat')
  const form = panel.querySelector('form')
  const label = root.querySelector('[data-label]')
  const timers = []

  const add = text => {
    const message = document.createElement('p')
    message.textContent = text
    chat.append(message)
    form.scrollIntoView({ block: 'nearest' })
    return message
  }

  // autoFocus puts the cursor in the message field. The conversation stays between visits.
  const drawer = createDrawer({
    triggerElement: root.querySelector('[data-open]'),
    direction: 'right',
    title: 'Order 1043',
    content: panel,
    autoFocus: true,
    contentClassName: 'demo-drawer',
    overlayClassName: 'demo-overlay',
    showHandle: true,
    closeButton: true,
    onOpenChange: open => {
      if (open) label.textContent = 'Ask about it'
    },
  })

  form.addEventListener('submit', event => {
    event.preventDefault()
    const text = form.elements.message.value.trim()
    form.reset()
    if (!text) return
    add(text).dataset.mine = ''
    // A pretend answer. It also arrives while the panel is closed.
    const answer = answers[timers.length % answers.length]
    const reply = () => {
      add(answer)
      if (!drawer.getSnapshot().state.isOpen) label.textContent = 'Read the answer'
    }
    timers.push(setTimeout(reply, 1500))
  })

  return () => {
    timers.forEach(clearTimeout)
    drawer.destroy()
  }
}
