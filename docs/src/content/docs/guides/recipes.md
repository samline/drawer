---
locale: en
title: 'Recipes'
description: 'Recipes: behavior, signatures and examples for @samline/drawer 6.1.1.'
sidebar:
  group: guides
  order: 2
---

End-to-end patterns for the common flows. These are focused TypeScript patterns. Snippets that use application helpers such as `buildFormFields()` expect your implementation and panel CSS. For independently runnable HTML, CSS and JavaScript, use [Working examples](../examples/).

- [Custom HTML content](#custom-html-content)
- [Render a pre-built form in a drawer](#render-a-pre-built-form-in-a-drawer)
- [Update content after creation](#update-content-after-creation)
- [Listen to lifecycle callbacks](#listen-to-lifecycle-callbacks)
- [Nested drawers](#nested-drawers)
- [Snap points](#snap-points)
- [Scale background](#scale-background)
- [Handle cycle](#handle-cycle)
- [Viewport keyboard handling](#viewport-keyboard-handling)
- [Built-in close button](#built-in-close-button)
- [Built-in trigger button (no external element)](#built-in-trigger-button-no-external-element)
- [Triggered by an external button](#triggered-by-an-external-button)
- [Programmatic open / close with a controller](#programmatic-open--close-with-a-controller)
- [Find an existing drawer](#imperative-helpers-no-controller)
- [Custom container](#custom-container)
- [Multiple independent drawers](#multiple-independent-drawers)
- [Subscribe to state changes from a higher-level component](#subscribe-to-state-changes-from-a-higher-level-component)
- [SPA / dynamic mount and unmount](#spa--dynamic-mount-and-unmount)
- [Open immediately on mount with animation](#open-immediately-on-mount-with-animation)
- [Build a sidebar panel with the right direction](#build-a-sidebar-panel-with-the-right-direction)
- [Common pitfalls](#common-pitfalls)

---

## Custom HTML content

The `content` slot accepts strings, numbers, `HTMLElement` instances, and thunks. Pick the form that matches how you build your UI.

```ts
import { createDrawer } from '@samline/drawer'

// 1. Plain text.
createDrawer({ id: 'a', content: 'Hello' })

// 2. Numeric badge as the title.
createDrawer({ id: 'b', title: 3, content: 'Tag' })
```

### Pre-built element

When the consumer already owns the DOM, pass the element directly. The runtime moves it into the dialog body slot.

```ts
import { createDrawer } from '@samline/drawer'

const form = document.createElement('form')
form.id = 'filters'
form.innerHTML = `
  <label>Search <input name="q" /></label>
  <button type="submit">Apply</button>
`

createDrawer({
  id: 'filters',
  title: 'Filters',
  content: form,
})
```

> **Move semantics**: the runtime adopts the element. Keep your own reference to the element if you need it after teardown; the owned host is removed from the document. The same element instance cannot be passed to a second `content` while the first drawer still owns it.

### Lazy thunk

Use a function when the content depends on state that may change, or when you want the runtime to rebuild it every time the dialog subtree is rebuilt (mount on open, rebuild on option-driven remount, re-invoke on every reopen).

```ts
import { createDrawer } from '@samline/drawer'

createDrawer({
  id: 'clock',
  title: 'Current time',
  content: () => {
    const node = document.createElement('p')
    node.className = 'clock'
    node.textContent = new Date().toLocaleTimeString()
    return node
  },
})
```

### Content that starts over on every open

A date picker forgets the chosen date, or a form comes back empty, when `content` is a function: the drawer removes its content after closing and calls the function again on the next open. Choose the fix by where the value lives.

**The value is in your page** (a form field, a store). Read it inside the function. The content then always matches the page, even when the form was reset while the drawer was closed:

```html
<form>
  <input name="date" readonly aria-label="Date" />
  <button type="button" id="choose-date">Choose a date</button>
</form>
```

```js
import 'cally'
import { createDrawer } from '@samline/drawer'

const field = document.querySelector('[name="date"]')

const drawer = createDrawer({
  title: 'Choose a date',
  content: () => {
    const calendar = document.createElement('calendar-date')
    calendar.innerHTML = '<calendar-month></calendar-month>'
    calendar.setAttribute('value', field.value)
    calendar.addEventListener('change', () => {
      field.value = calendar.value
      drawer.setOpen(false)
    })
    return calendar
  },
})

document.querySelector('#choose-date').addEventListener('click', () => drawer.setOpen(true))
```

Set values and listeners here, not in `onOpenChange`: that callback runs before the content is in the page.

**The value is only in the drawer** (a draft, an open section). Pass the element itself instead of a function. The drawer puts the same element back on every open, with its fields, listeners and component state:

```js
const draft = document.createElement('textarea')
draft.setAttribute('aria-label', 'Draft')

createDrawer({ title: 'New message', content: draft })
```

### Mixed slots

The same rules apply to `title` and `description`. Mix and match per slot.

```ts
import { createDrawer } from '@samline/drawer'

const heading = document.createElement('h2')
heading.textContent = 'Filters'

const helpText = document.createElement('p')
helpText.className = 'hint'
helpText.textContent = 'Refine the result set.'

createDrawer({
  id: 'filters',
  title: heading,
  description: helpText,
  content: () => {
    const body = document.createElement('div')
    body.append(buildFormFields())
    return body
  },
})
```

### Opt descendants out of drag

Add `data-drawer-no-drag` to any element inside `content` that should not start a drawer drag (inputs, scrollable lists, buttons). See [CSS styling](../../reference/css-styling/#data-drawer-no-drag--opt-out-marker-for-descendants-consumer-set) for the full marker contract.

```ts
const scrollList = document.createElement('ul')
scrollList.setAttribute('data-drawer-no-drag', '')
scrollList.innerHTML = '<li>One</li><li>Two</li><li>Three</li>'

createDrawer({ id: 'list', content: scrollList })
```

---

## Render a pre-built form in a drawer

This is the typical "drawer that wraps an existing form" pattern. Build the form once, hand the element to the drawer, and let the runtime own the lifecycle.

```html
<button id="open-feedback" type="button">Send feedback</button>
```

```ts
import { createDrawer, getDrawer } from '@samline/drawer'

const form = document.createElement('form')
form.id = 'feedback'
form.innerHTML = `
  <label>Subject <input name="subject" required /></label>
  <label>Message <textarea name="message" required></textarea></label>
  <button type="submit">Send</button>
`

form.addEventListener('submit', event => {
  event.preventDefault()
  const data = new FormData(form)
  console.log('submitted', Object.fromEntries(data))
  getDrawer('feedback')?.setOpen(false)
})

createDrawer({
  id: 'feedback',
  title: 'Send feedback',
  content: form,
  triggerElement: document.getElementById('open-feedback'),
  closeButton: true,
})
```

---

## Update content after creation

Use `drawer.update(options)` to merge new options into a live drawer. The runtime rebuilds the dialog subtree when the renderable slots change, which re-invokes thunks and re-mounts elements. An open drawer stays where it is; only a new `direction` enters again, from its own side.

```ts
import { createDrawer, getDrawer } from '@samline/drawer'

const drawer = createDrawer({ id: 'list', title: 'List' })

// Replace the body with a new pre-built element.
const listA = document.createElement('ul')
listA.innerHTML = '<li>A</li><li>B</li>'

drawer.update({ content: listA })

// Or via the registry helper.
const newBody = document.createElement('div')
newBody.textContent = 'Now showing something else.'
getDrawer('list')?.update({ content: newBody })
```

See [Controller updates](../../reference/controller/#common-methods).

---

## Listen to lifecycle callbacks

The runtime exposes six lifecycle callbacks. Wire them when you need to mirror the drawer's state into your own store, log, or analytics pipeline.

```ts
import { createDrawer } from '@samline/drawer'

const drawer = createDrawer({
  id: 'profile',
  title: 'Profile',

  // Open state changed.
  onOpenChange: open => {
    console.log('isOpen:', open)
  },

  // About to close (snapshot still shows isOpen: true).
  onClose: () => {
    console.log('about to close')
  },

  // 500 ms after the latest open/close transition.
  onAnimationEnd: open => {
    console.log('animation finished, open:', open)
  },

  // Runtime changed the active snap (drag, handle cycle, post-close reset).
  onActiveSnapPointChange: snapPoint => {
    console.log('snap:', snapPoint)
  },

  // Continuous drag progress.
  onDragChange: percentageDragged => {
    console.log('drag:', percentageDragged.toFixed(2))
  },

  // One-shot after a drag release.
  onReleaseChange: keptOpen => {
    console.log('release kept open:', keptOpen)
  },
})

drawer.setOpen(true)
```

Notes:

- `onClose` only fires on a `true → false` transition; destroying an open drawer does not call it.
- `onAnimationEnd` is a timer-based notification 500 ms after the latest open/close transition, not a `DOM animationend` event.
- `onActiveSnapPointChange` does not echo direct `setActiveSnapPoint()` calls.
- `onReleaseChange` does not fire for programmatic closes or overlay clicks.

---

## Nested drawers

Use `parentId` to relate a child drawer to a parent. The runtime scales and shifts the parent when the child opens, and closes / destroys the child with the parent.

```ts
import { createDrawer, getDrawer, getParentDrawer, getChildDrawers } from '@samline/drawer'

const parent = createDrawer({
  id: 'parent',
  direction: 'bottom',
  title: 'Account',
  content: 'Primary drawer body',
})

const child = createDrawer({
  id: 'child',
  parentId: 'parent',
  direction: 'right',
  title: 'Security',
  content: 'Nested drawer body',
  open: true,
})

// Both drawers open when you call setOpen on the child.
getParentDrawer('child')?.id // 'parent'
getChildDrawers('parent').map(d => d.id) // ['child']

// Destroying the parent recursively destroys the child.
parent.destroy()
getDrawer('child') // null
```

The parent's transform during the child's drag is driven by `runtime/nested.ts#getParentNestedVisualState`. The runtime re-applies the transform on every `onDragChange` of the child.

---

## Snap points

Snap points let the user drag the drawer between pre-defined positions. Numbers are fractions of the viewport or custom container (0–1). Every string is parsed as an absolute integer pixel count, so `'420px'` is 420 px and `'50%'` is 50 px rather than 50 percent.

```ts
import { createDrawer } from '@samline/drawer'

const drawer = createDrawer({
  id: 'filters',
  direction: 'bottom',
  title: 'Filters',
  content: 'Body',
  snapPoints: ['180px', '420px', 1],
  activeSnapPoint: '180px',
  fadeFromIndex: 1, // overlay fades at the second snap and beyond
  snapToSequentialPoint: false, // allow high-velocity skip to the last
})

drawer.setOpen(true)

// Programmatic snap jump:
drawer.setActiveSnapPoint(1) // jump to the last snap (1 = zero translation offset)
drawer.setActiveSnapPoint('420px') // jump to the middle snap
```

### Behavior

- On open, the content positions itself at the active snap's offset.
- During drag, the content interpolates between snaps via `getSnapDragValue(activeOffset, draggedDistance, direction)`.
- On release, `getSnapPointReleaseAction` decides whether to close, snap to a neighbor, or noop (stays put).
- The overlay is hidden below `fadeFromIndex` and visible at that index or above, with opacity interpolated while dragging across the boundary. When omitted, `fadeFromIndex` defaults to the final snap index.
- With `snapToSequentialPoint: true`, a high-velocity release that moved less than 40% of the drawer dimension advances at most one snap. A longer release still settles at the closest snap and may skip points. The default is `false`.

---

## Scale background

When `shouldScaleBackground: true`, the page shell (the element with `data-drawer-wrapper`) scales back as soon as the drawer opens and follows the drag. The runtime uses `runtime/transforms.ts#getBackgroundDragState` and `getBackgroundResetState` to drive the inline `transform`.

```html
<div data-drawer-wrapper id="app-shell">
  <main>App content</main>
</div>
```

```ts
import { createDrawer } from '@samline/drawer'
import '@samline/drawer/style.css'

const drawer = createDrawer({
  id: 'filters',
  title: 'Filters',
  content: 'Body',
  shouldScaleBackground: true,
})

drawer.setOpen(true)
```

Background-color handling is enabled by default while scaling: the body becomes black while a scale owner is open and the wrapper receives a translucent tint during drag. Set `setBackgroundColorOnScale: false` to disable the color writes, or `noBodyStyles: true` to suppress both those writes and the separate Safari fixed-body helper. The wrapper transform is reset after the final scale owner closes.

---

## Handle cycle

When `handleOnly: true` or `showHandle: true`, the runtime renders a built-in handle inside the dialog. Clicking the handle advances the active snap point via `runtime/handle.ts#getNextHandleState`.

- At any non-last snap, the click moves to the next snap.
- At the last snap with `dismissible: true`, the click closes the drawer.
- At the last snap with `dismissible: false`, the click cycles back to the first snap.
- With no `snapPoints` configured, the click is a noop regardless of `dismissible`.
- When `preventCycle: true`, the click is a noop.
- When a drag is in progress, the click is suppressed.

```ts
import { createDrawer } from '@samline/drawer'

const drawer = createDrawer({
  id: 'filters',
  title: 'Filters',
  content: 'Body',
  showHandle: true,
  snapPoints: ['120px', '320px', 1],
  handleClassName: 'my-handle',
})
```

The drag is restricted to the handle when `handleOnly: true`. With `showHandle: true`, the handle is visible but the drag can start from anywhere on the content surface.

---

## Viewport keyboard handling

`repositionInputs` is enabled by default. While the drawer is open and `window.visualViewport` exists, the dialog listens for viewport resizes and recomputes layout via `runtime/viewport.ts#getViewportDrivenDrawerLayout`.

- The first resize is ignored unless a text input, textarea, or editable element inside this drawer has focus. Once the keyboard is considered open, later resizes continue to update or restore the layout while it settles.
- `repositionInputs` writes `style.bottom` so the focused input stays above the mobile keyboard. Set it to `false` to opt out.
- `fixed: true` additionally writes `style.height`. Set `repositionInputs: false` when you want the height override without the default offset write.
- `preventScrollRestoration: true` flips `window.history.scrollRestoration` to `'manual'` while open and restores the previous value on close or destroy after the final owner releases it.

```ts
import { createDrawer } from '@samline/drawer'

const drawer = createDrawer({
  id: 'composer',
  title: 'Compose',
  content: 'Composer form',
  fixed: true,
  preventScrollRestoration: true,
})
```

---

## Built-in close button

`closeButton: true` (or an object) renders an in-drawer close control. The button is HMR-safe: the runtime cleans it up on every re-mount.

```ts
import { createDrawer } from '@samline/drawer'

createDrawer({
  id: 'filters',
  content: 'Body',
  closeButton: true,
})

// With overrides.
createDrawer({
  id: 'settings',
  content: 'Body',
  closeButton: {
    className: 'absolute top-5 right-5',
    icon: '\u2715', // rendered inside a <span aria-hidden="true">
    ariaLabel: 'Close settings',
  },
})
```

The button's `click` event `stopPropagation()`s so it does not bubble to the content. The defaults are class `drawer-close-button`, an SVG X icon in `currentColor`, and label `Close`. See [TypeScript → Close-button option shape](../../reference/typescript/#close-button-option-shape) for the full object contract.

---

## Built-in trigger button (no external element)

```ts
import { createDrawer } from '@samline/drawer'

const drawer = createDrawer({
  id: 'filters',
  triggerText: 'Open filters',
  title: 'Filters',
  content: 'Body',
})
```

The runtime mounts a `<button data-drawer-vanilla-trigger>` inside the host. The button is removed when the drawer is destroyed.

---

## Triggered by an external button

```html
<button id="open-filters">Open filters</button>
```

```ts
import { createDrawer } from '@samline/drawer'

const trigger = document.getElementById('open-filters')

const drawer = createDrawer({
  id: 'filters',
  triggerElement: trigger,
  title: 'Filters',
  content: 'Body',
})

// Replace the trigger later (the runtime rebinds the click listener):
drawer.update({ triggerElement: document.getElementById('open-filters-2') })

// Tear down:
drawer.destroy()
```

The runtime attaches a `click` listener on the trigger element when the drawer is created, and detaches / rebinds it on `update` and `destroy`.

---

## Programmatic open / close with a controller

```ts
import { createDrawer, destroyDrawers } from '@samline/drawer'

const drawer = createDrawer({
  id: 'profile',
  direction: 'bottom',
  title: 'Profile',
  content: 'Drawer body',
  showHandle: true,
  snapPoints: ['120px', '320px', 1],
  activeSnapPoint: '120px',
})

drawer.subscribe(snapshot => {
  console.log('drawer state:', snapshot.state.isOpen, snapshot.state.activeSnapPoint)
})

drawer.setOpen(true)
// ... user interacts ...
drawer.setActiveSnapPoint(1)
drawer.setOpen(false)

destroyDrawers() // cleanup
```

---

<span id="imperative-helpers-no-controller"></span>

## Find an existing drawer

Keep the controller when you create a drawer. Use the optional registry when another feature needs to find that same instance; a lookup never creates one.

```ts
import { createDrawer, getDrawer } from '@samline/drawer'

const drawer = createDrawer({ id: 'filters', title: 'Filters' })

// In another feature:
const filters = getDrawer('filters')
filters?.setOpen(true)
filters?.update({ title: 'Product filters' })

// The feature that created it owns cleanup:
drawer.destroy()
```

`getDrawers()` lists registered controllers. `destroyDrawers()` disposes the entire registry when the application itself shuts down. Neither is needed for a single component's lifecycle.

---

## Custom container

Prefer `container` when a drawer belongs inside a specific DOM region. The default target is `document.body`.

```html
<div id="drawer-region"></div>
```

```ts
import { createDrawer } from '@samline/drawer'

const container = document.getElementById('drawer-region')
if (!container) throw new Error('Missing drawer region')

createDrawer({ id: 'region-a', container, content: 'A' })
createDrawer({ id: 'region-b', container, content: 'B' })
```

The container receives two dedicated `[data-drawer-vanilla-root]` children, one per id. Fractional snap points use `container.getBoundingClientRect()` rather than the full viewport.

---

## Multiple independent drawers

```ts
import { createDrawer, getDrawers, destroyDrawers } from '@samline/drawer'

createDrawer({ id: 'a', direction: 'bottom', title: 'A', content: 'A' })
createDrawer({ id: 'b', direction: 'right', title: 'B', content: 'B' })

console.log(Object.keys(getDrawers())) // ['a', 'b']

destroyDrawers()
```

Each drawer has its own host and lifecycle. If both use the same custom `container`, the runtime appends two `[data-drawer-vanilla-root]` children; destroying one leaves the other intact. Open order, not creation or update order, determines which drawer handles Escape and owns shared scale state. The IIFE exposes these helpers through `window.Drawer`; the root module does not export a `browser` namespace.

---

## Subscribe to state changes from a higher-level component

```ts
import { createDrawer } from '@samline/drawer'

const drawer = createDrawer({ id: 'filters', title: 'Filters', content: 'Body' })

const unsubscribe = drawer.subscribe(snapshot => {
  // Dispatch a Redux / Zustand / Pinia action, run a useEffect, etc.
  console.log('state changed:', snapshot.state.isOpen)
})

// Later, when the consumer unmounts:
unsubscribe()
drawer.destroy()
```

`getSnapshot()` returns the current snapshot synchronously, which is useful for selectors that read on every render.

---

## SPA / dynamic mount and unmount

Pair `createDrawer` with the consumer's mount / unmount lifecycle. The runtime does not auto-destroy when a controller reference is dropped; its host remains until `drawer.destroy()` or `destroyDrawers()` runs.

```ts
const showFilters = () => {
  const drawer = createDrawer({ id: 'filters', title: 'Filters', content: 'Body' })
  drawer.setOpen(true)
  return () => drawer.destroy() // return the cleanup
}

// In the consumer (React, Vue, Svelte, vanilla — anything):
const close = showFilters()
// ... later:
close()
```

Pair this with the [browser global helpers](../runtime-contract/#browser-global-helpers) when loading from a `<script>` tag: keep the controller returned by `window.Drawer.createDrawer` and call its destroy() on teardown.

---

## Open immediately on mount with animation

Creating a drawer with `open: true` mounts the dialog and skips the entrance animation. To get an animated "open on mount" instead, create the drawer closed and call `setOpen(true)` after the mount is fully wired.

```ts
import { createDrawer } from '@samline/drawer'

const drawer = createDrawer({
  id: 'flash',
  title: 'New message',
  content: 'You have a new reply.',
  // no `open`; the drawer is initially closed and host-only
})

// Defer the open to the next microtask so the runtime can
// finish wiring the dialog subtree before the animation runs.
queueMicrotask(() => drawer.setOpen(true))
```

`defaultOpen: true` shows the drawer at once, without the entrance animation (e.g. a message that should be visible on every page load).

---

## Build a sidebar panel with the right direction

The runtime owns the slide and drag axis, but the consumer still positions the panel. Use `direction: 'left'` or `'right'` and pair it with a width in your own CSS.

```ts
import { createDrawer } from '@samline/drawer'

createDrawer({
  id: 'side-panel',
  direction: 'right',
  title: 'Filters',
  content: 'Body',
  modal: true,
  dismissible: true,
  showHandle: false,
})
```

```css
[data-drawer-direction='right'] {
  position: fixed;
  z-index: 100;
  width: min(24rem, 90vw);
  background: white;
  right: 0;
  top: 0;
  bottom: 0;
}
```

The drag axis is `x` for `left` / `right` drawers. Perpendicular page scrolls will not start a drawer drag. See [CSS styling → Position all four directions](../../reference/css-styling/#position-all-four-directions) for the full CSS shell.

---

## Common pitfalls

- **Creation is explicit.** Duplicate ids throw. Omit id for independent generated ids, or use a unique explicit id when registry lookup is needed.
- **Drag intent is axis-gated in every direction.** Top/bottom drawers wait for dominant Y movement; left/right drawers wait for dominant X movement. A perpendicular gesture is rejected before pointer capture. A child with `data-drawer-no-drag` also never starts a drag.
- **A close starts at the current transform.** Programmatic and drag-release closes do not reset to the fully open position before animating to the directional endpoint.
- **Input repositioning requires `window.visualViewport`.** The runtime guards the API and leaves CSS layout alone when it is absent. When present, resize writes remain focus-gated.
- **`setActiveSnapPoint` re-renders the dialog.** If you call it many times in a tick, debounce or only call it on user-driven events.
- **`history.scrollRestoration`** is touched when `preventScrollRestoration: true`. The runtime saves the previous value on open and restores it on close or destroy after the final owner. If it was already `'manual'`, that value remains unchanged.
- **`HTMLElement` content is moved, not cloned.** Do not append the same element to a second `content` while the first drawer still owns it. Use a thunk if you need a fresh node per open.
- **Thunks re-run on every reopen.** Lazy presence unmounts the dialog subtree on close, so any `() => HTMLElement` is invoked again on the next open. Cache expensive work outside the thunk.
- **Closing is not destroying.** `drawer.setOpen(false)` preserves identity for reopening; drawer.destroy() removes that instance and destroyDrawers() clears the registry.
- **Body pointer events are application-owned.** Drawer open, non-modal open, close, and destroy never write `document.body.style.pointerEvents`.
- **`createDrawerController` is headless.** It publishes snapshots but does not mount DOM and ignores DOM-only options such as `content`, `container`, `triggerElement`, `closeButton`, or class names. Use `createDrawer` for the full vanilla API.
- **Child auto-focus is opt-in.** Modal focus always moves inside the drawer. The default `autoFocus: false` focuses the dialog container; set `autoFocus: true` to focus its first visible control.

## External ARIA targets

When your content supplies its own heading and description, pass their unique ids through `ariaLabelledBy` and `ariaDescribedBy`. Those nodes must exist whenever the dialog is mounted. Do not point at a node that another drawer may move or remove.

```js
import { createDrawer } from '@samline/drawer'

createDrawer({
  id: 'custom-profile',
  ariaLabelledBy: 'custom-profile-heading',
  ariaDescribedBy: 'custom-profile-description',
  content: () => {
    const body = document.createElement('section')
    const heading = document.createElement('h2')
    heading.id = 'custom-profile-heading'
    heading.textContent = 'Your profile'
    const description = document.createElement('p')
    description.id = 'custom-profile-description'
    description.textContent = 'Review your account details.'
    body.append(heading, description)
    return body
  },
  closeButton: { icon: '×', ariaLabel: 'Close profile' },
})
```

## All four directions

Every direction uses its matching axis for open, close, drag, and snap behavior:

| `direction` | Enters from | Drag toward close |
| ----------- | ----------- | ----------------- |
| `top`       | top         | up                |
| `bottom`    | bottom      | down              |
| `left`      | left        | left              |
| `right`     | right       | right             |

```ts
import { createDrawer } from '@samline/drawer'
import '@samline/drawer/style.css'

const drawers = {
  top: createDrawer({ id: 'from-top', direction: 'top', content: 'Top drawer' }),
  bottom: createDrawer({ id: 'from-bottom', direction: 'bottom', content: 'Bottom drawer' }),
  left: createDrawer({ id: 'from-left', direction: 'left', content: 'Left drawer' }),
  right: createDrawer({ id: 'from-right', direction: 'right', content: 'Right drawer' }),
}

drawers.right.setOpen(true)
```

The shared stylesheet supplies direction-aware transforms, but your CSS must position each panel on the matching edge. Start with the [four-direction positioning recipe](../../reference/css-styling/#position-all-four-directions).

## Modal and dismissible behavior

`modal` controls page isolation, `overlay` controls backdrop rendering, and `dismissible` controls user dismissal paths. They are independent.

| Options                                               | Overlay | Focus/scroll lock | Escape, overlay, drag close | Programmatic and built-in close button |
| ----------------------------------------------------- | ------- | ----------------- | --------------------------- | -------------------------------------- |
| `modal: true`, `dismissible: true`                    | Yes     | Yes               | Enabled                     | Enabled                                |
| `modal: true`, `dismissible: false`                   | Yes     | Yes               | Disabled                    | Enabled                                |
| `modal: false`, `dismissible: true`                   | No      | No                | Escape and drag enabled     | Enabled                                |
| `modal: false`, `overlay: true`, `dismissible: true`  | Yes     | No                | Enabled                     | Enabled                                |
| `modal: false`, `overlay: true`, `dismissible: false` | Yes     | No                | Disabled                    | Enabled                                |

```ts
const drawer = createDrawer({
  id: 'required-choice',
  title: 'Choose an option',
  content: 'This modal cannot be dismissed accidentally.',
  modal: true,
  dismissible: false,
  closeButton: { ariaLabel: 'Cancel choice' },
  autoFocus: true,
})

drawer.setOpen(true)
```

`autoFocus: false` still moves modal focus to the dialog itself. Set `autoFocus: true` to focus its first visible focusable descendant. When closing, focus restoration is stack-aware across multiple drawers.

## Headless custom renderer

`createDrawerController()` provides synchronous observable state without DOM, registry lifecycle, callback invocation, or page effects. Render and clean up your own UI from subscriptions.

```ts
import { createDrawerController } from '@samline/drawer'

const customPanel = document.querySelector<HTMLElement>('#custom-panel')
const openButton = document.querySelector<HTMLButtonElement>('#open-custom')
const closeButton = document.querySelector<HTMLButtonElement>('#close-custom')
if (!customPanel || !openButton || !closeButton) throw new Error('Missing custom renderer elements')

const state = createDrawerController({
  id: 'filters',
  direction: 'right',
  defaultOpen: false,
})

const unsubscribe = state.subscribe(snapshot => {
  customPanel.hidden = !snapshot.state.isOpen
  customPanel.dataset.direction = snapshot.state.direction
})

openButton.addEventListener('click', () => state.setOpen(true))
closeButton.addEventListener('click', () => state.setOpen(false))

// On teardown:
unsubscribe()
```

Callbacks stored in `CommonDrawerOptions` do not run in headless mode. Parent validation, focus, scroll locking, snap reset, and animations are also the custom renderer's responsibility.
