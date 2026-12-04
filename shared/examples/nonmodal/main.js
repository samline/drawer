import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const shapes = root.querySelectorAll('[data-shape]')
  const panel = root.querySelector('template').content.firstElementChild.cloneNode(true)
  const sliders = panel.querySelectorAll('input')
  let selected

  const drawer = createDrawer({
    direction: 'right',
    title: 'Shape',
    content: panel,
    modal: false,
    contentClassName: 'demo-drawer demo-floating inspector',
    showHandle: true,
    closeButton: true,
    onClose: () => select(null),
  })

  const select = shape => {
    selected = shape
    shapes.forEach(item => {
      item.ariaPressed = String(item === shape)
    })
    if (!shape) return
    sliders.forEach(slider => {
      slider.value = getComputedStyle(shape).getPropertyValue(slider.name)
    })
    drawer.update({ title: shape.dataset.shape })
    drawer.setOpen(true)
    shape.scrollIntoView({ block: 'nearest' })
  }

  shapes.forEach(shape => shape.addEventListener('click', () => select(shape)))
  sliders.forEach(slider => {
    slider.addEventListener('input', () => selected?.style.setProperty(slider.name, slider.value))
  })

  return drawer.destroy
}
