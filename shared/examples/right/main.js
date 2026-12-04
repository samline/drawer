import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const template = root.querySelector('template')

  const drawer = createDrawer({
    direction: 'right',
    contentClassName: 'demo-drawer',
    overlayClassName: 'demo-overlay',
    showHandle: true,
    closeButton: true,
  })

  // One drawer serves every product: fill it, then open it.
  const show = product => {
    const details = template.content.firstElementChild.cloneNode(true)
    details.querySelector('[data-price]').textContent = product.dataset.price
    details.querySelector('[data-about]').textContent = product.dataset.about
    details.querySelector('.product-photo').append(product.querySelector('svg').cloneNode(true))
    details.style.setProperty('--color', product.dataset.color ?? '#a8552f')
    details.querySelectorAll('input').forEach(input => {
      input.checked = input.value === (product.dataset.color ?? '#a8552f')
      input.addEventListener('change', () => {
        product.dataset.color = input.value
        product.style.setProperty('--color', input.value)
        details.style.setProperty('--color', input.value)
      })
    })
    drawer.update({ title: product.dataset.product, content: details })
    drawer.setOpen(true)
  }

  root.querySelectorAll('[data-product]').forEach(product => {
    product.addEventListener('click', () => show(product))
  })

  return drawer.destroy
}
