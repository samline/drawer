import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const content = name =>
    root.querySelector(`template[${name}]`).content.firstElementChild.cloneNode(true)
  let attempts = 0
  let request

  // Replace this timer with your own fetch().
  const load = () => {
    clearTimeout(request)
    drawer.update({ title: 'Tracking', content: content('data-loading') })
    request = setTimeout(() => {
      attempts += 1
      if (attempts > 1) {
        drawer.update({ title: 'Arrives tomorrow', content: content('data-result') })
        return
      }
      const error = content('data-error')
      error.querySelector('[data-retry]').addEventListener('click', load)
      drawer.update({ title: 'No answer', content: error })
    }, 1200)
  }

  const drawer = createDrawer({
    triggerElement: root.querySelector('[data-open]'),
    title: 'Tracking',
    contentClassName: 'demo-drawer',
    overlayClassName: 'demo-overlay',
    showHandle: true,
    closeButton: true,
    onOpenChange: open => {
      if (open) queueMicrotask(load)
      else clearTimeout(request)
    },
  })

  return () => {
    clearTimeout(request)
    drawer.destroy()
  }
}
