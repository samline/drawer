import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const clone = name =>
    root.querySelector(`template[${name}]`).content.firstElementChild.cloneNode(true)
  const order = clone('data-checkout')
  const options = clone('data-options')
  const look = {
    contentClassName: 'demo-drawer',
    overlayClassName: 'demo-overlay',
    showHandle: true,
    closeButton: true,
  }

  const checkout = createDrawer({
    ...look,
    triggerElement: root.querySelector('[data-open]'),
    title: 'Checkout',
    content: order,
  })

  // parentId makes this drawer open on top of the checkout and close before it.
  const delivery = createDrawer({
    ...look,
    parentId: checkout.id,
    triggerElement: order.querySelector('[data-change]'),
    title: 'Delivery',
    content: options,
  })

  options.addEventListener('change', event => {
    const total = 50 + Number(event.target.value)
    order.querySelector('[data-delivery]').textContent =
      event.target.parentElement.textContent.trim()
    order.querySelector('[data-total]').textContent = `$${total}`
  })

  options.querySelector('[data-done]').addEventListener('click', () => delivery.setOpen(false))

  order.querySelector('[data-place]').addEventListener('click', () => {
    const total = order.querySelector('[data-total]').textContent
    root.querySelector('[data-status]').textContent = `Order placed. Total: ${total}`
    checkout.setOpen(false)
  })

  // Destroying the parent destroys its nested drawer too.
  return checkout.destroy
}
