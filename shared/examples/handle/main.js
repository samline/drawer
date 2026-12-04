import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const panel = root.querySelector('template').content.firstElementChild.cloneNode(true)
  const pad = panel.querySelector('.pad')
  const line = pad.querySelector('path')
  const save = panel.querySelector('[data-save]')
  let drawing = ''

  const draw = (event, command) => {
    const box = pad.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * 400
    const y = ((event.clientY - box.top) / box.height) * 160
    drawing += `${command}${x.toFixed(1)} ${y.toFixed(1)}`
    line.setAttribute('d', drawing)
    save.disabled = false
  }

  pad.addEventListener('pointerdown', event => {
    pad.setPointerCapture(event.pointerId)
    draw(event, 'M')
  })
  pad.addEventListener('pointermove', event => {
    if (pad.hasPointerCapture(event.pointerId)) draw(event, 'L')
  })

  panel.querySelector('[data-clear]').addEventListener('click', () => {
    drawing = ''
    line.setAttribute('d', '')
    save.disabled = true
  })
  save.addEventListener('click', () => {
    root.querySelector('[data-signed]').setAttribute('d', drawing)
    root.querySelector('[data-status]').textContent = 'Signed just now'
    drawer.setOpen(false)
  })

  const drawer = createDrawer({
    triggerElement: root.querySelector('[data-open]'),
    title: 'Sign here',
    content: panel,
    handleOnly: true,
    contentClassName: 'demo-drawer',
    overlayClassName: 'demo-overlay',
    closeButton: true,
  })

  return drawer.destroy
}
