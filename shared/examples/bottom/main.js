import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const panel = root.querySelector('template').content.firstElementChild.cloneNode(true)
  const lines = [...panel.querySelectorAll('[data-line]')]

  // The quantities in the bag are the only state. The page and the panel read them.
  const render = () => {
    let count = 0
    let total = 0
    lines.forEach(line => {
      const quantity = line.querySelector('input').valueAsNumber || 0
      line.hidden = quantity === 0 && !line.contains(document.activeElement)
      count += quantity
      total += quantity * Number(line.dataset.price)
    })
    panel.querySelector('[data-empty]').hidden = count > 0
    panel.querySelector('[data-total]').textContent = `$${total}`
    root.querySelector('[data-count]').textContent = count
  }

  root.querySelectorAll('[data-add]').forEach(button => {
    button.addEventListener('click', () => {
      lines
        .find(line => line.dataset.line === button.dataset.add)
        .querySelector('input')
        .stepUp()
      render()
    })
  })
  panel.addEventListener('input', render)
  render()

  const drawer = createDrawer({
    triggerElement: root.querySelector('[data-open]'),
    title: 'Your bag',
    content: panel,
    contentClassName: 'demo-drawer',
    overlayClassName: 'demo-overlay',
    showHandle: true,
    closeButton: true,
    onClose: render,
  })

  return drawer.destroy
}
