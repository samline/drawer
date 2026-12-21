import { exampleSelect } from './example-select'
import type { DemoPreset } from '../i18n/translations/en/demo'

export type ExampleName = DemoPreset | 'starter'

// Each example is three real files. The live preview runs them and the code
// viewer shows them, so the two can never differ.
const files = import.meta.glob<string>('../examples/**/*.{html,css,js}', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const read = (path: string) => {
  const text = files[`../examples/${path}`]
  if (text === undefined) throw new Error(`Missing example file: ${path}`)
  return text
}

/** What the page and the panel look like, without this site's theme. */
export const fieldStyles = exampleSelect('.demo-field select:not([multiple])')
export const baseStyles = `${read('tokens.css')}\n${read('base.css')}\n${fieldStyles}`

export const exampleMarkup = (name: ExampleName) => read(`${name}/index.html`)
export const exampleStyles = (name: ExampleName) => read(`${name}/style.css`)

/** The script as an application writes it: set up this page's example. */
export const exampleScript = (name: ExampleName) =>
  `${read(`${name}/main.js`).replace('export const setup', 'const setup')}
setup(document.querySelector('.demo'))
`
