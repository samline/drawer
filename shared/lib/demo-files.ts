import { format, resolveConfig } from 'prettier'
import { presets, starter } from '../i18n/translations/en/demo'
import {
  baseStyles,
  exampleMarkup,
  exampleScript,
  exampleStyles,
  type ExampleName,
} from './demo-source'
import { project } from './project.mjs'
import controls from '../i18n/translations/en/controls'

// Read formatting options once at build time. Both consumers share the same files.
const options = await resolveConfig(process.cwd())
export type DemoMode = 'cdn' | 'esm'
const packageImport = "import { createDrawer } from '@samline/drawer'\n"
const behaviorFor = (name: ExampleName, mode: DemoMode, separate = true) =>
  exampleScript(name).replace(
    packageImport,
    mode === 'esm'
      ? `${packageImport}import '@samline/drawer/style.css'\n${separate ? "import './style.css'\n" : ''}`
      : 'const { createDrawer } = window.Drawer\n'
  )
const stylesFor = (name: ExampleName) => `${baseStyles}\n${exampleStyles(name)}`
const documentFor = (separate: boolean, preset: ExampleName, mode: DemoMode) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${preset === 'starter' ? starter.title : presets[preset].title}</title>

${mode === 'cdn' && project.delivery.cdnStylesheet ? `<link rel="stylesheet" href="${project.delivery.cdnStylesheet}">` : ''}
${separate ? (mode === 'cdn' ? '<link rel="stylesheet" href="./style.css">' : '') : `<style>\n${stylesFor(preset)}\n</style>`}
</head>

<body>
<main class="demo">
${exampleMarkup(preset)}
</main>

${mode === 'cdn' && project.delivery.cdnScript ? `<script src="${project.delivery.cdnScript}"></script>` : ''}
${separate ? (mode === 'esm' ? '<script type="module" src="./main.js"></script>' : '<script src="./main.js" defer></script>') : `<script${mode === 'esm' ? ' type="module"' : ''}>\n${behaviorFor(preset, mode, false)}\n</script>`}
</body>
</html>`

export const createDemoFiles = async (preset: ExampleName = 'starter', mode: DemoMode = 'cdn') => ({
  files: [
    {
      id: 'html',
      label: controls.codeFiles.html,
      filename: 'index.html',
      language: 'html' as const,
      code: await format(documentFor(true, preset, mode), { ...options, parser: 'html' }),
    },
    {
      id: 'css',
      label: controls.codeFiles.css,
      filename: 'style.css',
      language: 'css' as const,
      code: await format(stylesFor(preset), { ...options, parser: 'css' }),
    },
    {
      id: 'javascript',
      label: controls.codeFiles.javascript,
      filename: 'main.js',
      language: 'javascript' as const,
      code: await format(behaviorFor(preset, mode), { ...options, parser: 'babel' }),
    },
  ],
  complete: {
    code: await format(documentFor(false, preset, mode), { ...options, parser: 'html' }),
  },
  markup: await format(exampleMarkup(preset), { ...options, parser: 'html' }),
})
export const demoFiles = createDemoFiles()
