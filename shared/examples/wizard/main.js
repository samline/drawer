import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const form = root.querySelector('template').content.firstElementChild.cloneNode(true)
  const steps = [...form.querySelectorAll('[data-step]')]
  const back = form.querySelector('[data-back]')
  let step = 0

  const paint = tote => {
    tote.dataset.color = form.elements.color.value
    tote.querySelector('span').textContent = form.elements.initials.value.toUpperCase()
  }

  const show = next => {
    step = next
    steps.forEach((item, index) => {
      item.hidden = index !== step
    })
    back.disabled = step === 0
    form.querySelector('button:not([type])').textContent = step === 0 ? 'Continue' : 'Finish'
    steps[step].querySelector('legend').focus()
  }

  form.addEventListener('input', () => paint(form.querySelector('[data-tote]')))
  back.addEventListener('click', () => show(step - 1))
  form.addEventListener('submit', event => {
    event.preventDefault()
    if (step < steps.length - 1) {
      show(step + 1)
      return
    }
    paint(root.querySelector('[data-tote]'))
    const initials = form.elements.initials.value.toUpperCase()
    root.querySelector('[data-status]').textContent =
      `${form.elements.color.value} canvas, ${initials || 'no initials'}`
    drawer.setOpen(false)
  })

  const drawer = createDrawer({
    triggerElement: root.querySelector('[data-open]'),
    title: 'Make it yours',
    content: form,
    contentClassName: 'demo-drawer',
    overlayClassName: 'demo-overlay',
    showHandle: true,
    closeButton: true,
    onClose: () => show(0),
  })

  return drawer.destroy
}
