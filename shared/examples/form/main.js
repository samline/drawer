import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const products = [...root.querySelectorAll('[data-type]')]
  const form = root.querySelector('template').content.firstElementChild.cloneNode(true)

  const matches = () => {
    const values = new FormData(form)
    const types = values.getAll('type')
    const price = Number(values.get('price'))
    return products.filter(
      product => types.includes(product.dataset.type) && Number(product.dataset.price) <= price
    )
  }

  // The button says how many products are left before you apply the filter.
  form.addEventListener('input', () => {
    form.querySelector('output').value = form.elements.price.value
    form.querySelector('button').textContent = `Show ${matches().length} products`
  })

  form.addEventListener('submit', event => {
    event.preventDefault()
    const found = matches()
    products.forEach(product => {
      product.hidden = !found.includes(product)
    })
    root.querySelector('[data-count]').textContent = found.length
    drawer.setOpen(false)
  })

  const drawer = createDrawer({
    triggerElement: root.querySelector('[data-open]'),
    title: 'Filter products',
    content: form,
    contentClassName: 'demo-drawer',
    overlayClassName: 'demo-overlay',
    showHandle: true,
    closeButton: true,
  })

  return drawer.destroy
}
