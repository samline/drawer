import { describe, expect, it } from 'vitest'

import packageJson from '../package.json'

describe('package metadata', () => {
  it('uses the Samline package identity', () => {
    expect(packageJson.name).toBe('@samline/drawer')
    expect(packageJson.homepage).toBe('https://samline.github.io/drawer/')
    expect(packageJson.repository?.url).toBe('git+https://github.com/samline/drawer.git')
    expect(packageJson.bugs?.url).toBe('https://github.com/samline/drawer/issues')
  })

  it('publishes the expected multi-entry surface', () => {
    expect(packageJson.exports).toMatchObject({
      '.': expect.any(Object),
      './browser': {
        import: { types: './dist/browser/index.d.ts', default: './dist/browser/index.js' },
        require: { types: './dist/browser/index.d.cts', default: './dist/browser/index.cjs' },
      },
      './browser/global': './dist/browser/drawer.global.js',
      './style.css': './dist/style.css',
      './styles.css': './dist/style.css',
    })

    expect(packageJson.files).toEqual(['dist', 'CHANGELOG.md'])
  })

  it('keeps runtime dependencies and framework peers out of the published package', () => {
    expect(packageJson).not.toHaveProperty('dependencies')
    expect(packageJson).not.toHaveProperty('optionalDependencies')
    expect(packageJson).not.toHaveProperty('peerDependencies')
  })

  it('preserves the CSS and global bundle side effects', () => {
    expect(packageJson.sideEffects).toEqual([
      './dist/browser/drawer.global.js',
      './dist/browser/global.global.js',
      './dist/style.css',
    ])
  })
})
