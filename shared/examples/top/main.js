import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const page = root.querySelector('[data-page]')
  const panel = root.querySelector('template').content.firstElementChild.cloneNode(true)
  const search = panel.querySelector('input')
  const status = panel.querySelector('[role="status"]')
  const commands = [...panel.querySelectorAll('[data-command]')]
  const visible = () => commands.filter(command => !command.parentElement.hidden)

  const filter = () => {
    const query = search.value.trim().toLowerCase()
    commands.forEach(command => {
      command.parentElement.hidden = !command.textContent.toLowerCase().includes(query)
    })
    status.textContent = visible().length ? '' : 'No command matches.'
  }

  commands.forEach(command => {
    command.ariaPressed = 'false'
    command.addEventListener('click', () => {
      const on = page.toggleAttribute(`data-${command.dataset.command}`)
      command.ariaPressed = String(on)
      drawer.setOpen(false)
    })
  })

  search.addEventListener('input', filter)
  panel.addEventListener('keydown', event => {
    const items = [search, ...visible()]
    const index = items.indexOf(document.activeElement)
    if (event.key === 'ArrowDown') items[index + 1]?.focus()
    else if (event.key === 'ArrowUp') items[index - 1]?.focus()
    else if (event.key === 'Enter' && index === 0) visible()[0]?.click()
    else return
    event.preventDefault()
  })

  const drawer = createDrawer({
    triggerElement: root.querySelector('[data-open]'),
    direction: 'top',
    title: 'Commands',
    content: panel,
    contentClassName: 'demo-drawer',
    overlayClassName: 'demo-overlay',
    showHandle: true,
    closeButton: true,
    autoFocus: true,
    onClose: () => {
      search.value = ''
      filter()
    },
  })

  return drawer.destroy
}
