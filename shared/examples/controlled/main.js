import { createDrawer } from '@samline/drawer'

export const setup = root => {
  const panel = root.querySelector('template').content.firstElementChild.cloneNode(true)
  const episodes = root.querySelectorAll('[data-episode]')
  const play = panel.querySelector('[data-play]')
  const resize = panel.querySelector('[data-size]')
  const position = panel.querySelector('input')
  // Room for the title and the buttons, also with larger text.
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
  const small = `${Math.round(rem * 14)}px`
  let playing = false

  const time = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
  const show = () => {
    panel.querySelector('output').value = time(position.valueAsNumber)
    play.textContent = playing ? 'Pause' : 'Play'
  }

  // A pretend player: replace it with an <audio> element.
  const clock = setInterval(() => {
    if (!playing) return
    position.stepUp()
    show()
  }, 1000)

  const label = size => {
    resize.textContent = size === 1 ? 'Shrink' : 'Expand'
  }

  const drawer = createDrawer({
    content: panel,
    modal: false,
    snapPoints: [small, 1],
    activeSnapPoint: small,
    contentClassName: 'demo-drawer player',
    showHandle: true,
    closeButton: { ariaLabel: 'Stop and close' },
    onActiveSnapPointChange: label,
    onClose: () => {
      playing = false
      episodes.forEach(item => item.removeAttribute('aria-current'))
    },
  })

  resize.addEventListener('click', () => {
    const size = drawer.getSnapshot().state.activeSnapPoint === 1 ? small : 1
    drawer.setActiveSnapPoint(size)
    label(size)
  })
  play.addEventListener('click', () => {
    playing = !playing
    show()
  })
  position.addEventListener('input', show)

  episodes.forEach(episode => {
    episode.addEventListener('click', () => {
      episodes.forEach(item => item.removeAttribute('aria-current'))
      episode.setAttribute('aria-current', 'true')
      position.max = episode.dataset.minutes * 60
      position.value = 0
      panel.querySelector('[data-length]').textContent = time(Number(position.max))
      playing = true
      show()
      drawer.update({ title: episode.dataset.episode })
      drawer.setOpen(true)
    })
  })

  return () => {
    clearInterval(clock)
    drawer.destroy()
  }
}
