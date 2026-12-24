# Drawer website

Landing, Examples and Docs for `@samline/drawer` 6.2.0. The package’s runtime, exports, Node 20+ requirement, README, license and release history remain the package contract. Website tooling requires Node **22.12+**.

## Run locally

```sh
pnpm install --frozen-lockfile
bun run site:dev
```

Open <http://127.0.0.1:4340/drawer/>. Docs runs on 4341 and owns its development module origin; Landing redirects article links there. To exercise generated search and the complete production artifact:

```sh
bun run build
bun run site:build
bun run site:preview
```

- Home: <http://127.0.0.1:4340/drawer/>
- Examples: <http://127.0.0.1:4340/drawer/examples/>
- Docs: <http://127.0.0.1:4340/drawer/docs/>

The combined Pages artifact is `landing/dist/`, including Pagefind search, assets, redirects and both sitemaps. No backend is required. The original Starlight site has been retired after section/fragment reconciliation; its committed Git revision is recorded in the migration manifest. The original Markdown reference remains in Git history; duplicate repository stubs have been retired in favor of the maintained collection. Pages builds the combined site.

## Maintain

- `project.config.json` owns site identity, public URL, namespace, accent palette, CDN assets and package version. Keep it aligned with `package.json`. CDN paths are pinned to 6.2.0 and correspond to the package’s real distribution outputs.
- `landing/src/i18n/translations/en/` owns landing copy. Article prose lives in `docs/src/content/docs/`. Shared UI copy lives in `shared/i18n/`.
- `shared/components/Playground.astro` supplies Home, Examples and Docs previews. `shared/i18n/translations/en/demo.ts` owns editable scenario copy, while `shared/lib/demo-source.ts` and `demo-files.ts` generate/format complete and split files for both loading modes. Previews import public APIs, resolved by each app’s Vite aliases to this checkout; never duplicate runtime gestures, focus, animation or locks.
- Examples cover twenty-one scenarios, described below. Copied browser files require network access for jsDelivr. Browser tests intercept those exact URLs with the locally built distribution to test reproducibly; they do not establish CDN availability or npm publication.
- `content-audit.json` maps the source documentation, public exports, every option/default/callback, controller members and browser additions to reviewed destinations. `site-tools/doc-migration.json` records corrections and route mappings. Keep both current when APIs change.
- `CHANGELOG.md` remains the single release history, loaded through the docs collection. Preserve breaking-change labels and historical publication distinctions.
- `skills/drawer/SKILL.md` is the single package-integration skill source. Its generated download is linked from the Examples closing resources, the shared Landing footer and the package README. Keep these package-specific labels and base-aware download links distinct from the template's website-adaptation skill.
- `site-tools/assemble.mjs` merges the apps and preserves old Starlight URLs. Historical source is pinned in Git by content-audit.json and the migration manifest; the collection is the only maintained article tree.
- Website commands use `site:`. Runtime `build`, `test`, `typecheck` and `prepublishOnly` retain their roles. The npm `files: ["dist", "CHANGELOG.md"]` allowlist excludes the website; inspect the archive before publishing.

## Verification

```sh
bun run check
bun run site:verify
bun run site:check:release
npm pack --dry-run --json
```

`site:verify` covers both Astro diagnostics, the protected component visual contract, formatting, tooling tests, alternate root/nested base builds, combined links, and browser regressions. The browser suite verifies themes, responsive/enlarged text, no-JS content, keyboard behavior, exact copying, copied CDN/ESM executions, local fonts, reveal, search and detach/reinsertion cleanup.

## Theme provenance

The [canonical template](https://github.com/samline/package-landing-docs) owns shared design. Preserve local WOFF2 fonts and licenses. The Drawer magenta accent lives in project.config.json and content-audit.json.themeReview. See [REFERENCE.md](REFERENCE.md) for fingerprint review.

The canonical adaptation skill lives in the companion https://github.com/samline/package-landing-docs repository. Project memory is consolidated in [AGENTS.md](AGENTS.md); generic vendored skill libraries and obsolete audit dumps are retained in Git history rather than duplicated here.

## Performance validation

The [PageSpeed performance contract](AGENTS.md#pagespeed-performance-contract) governs all three surfaces. Goals are 95+ mobile performance, 100 desktop, and 100 accessibility/best practices/SEO. These are targets, not measured results.

On 2026-10-19 the production build was reviewed locally. No controlled Lighthouse median or deployed HTTPS PageSpeed baseline has been measured for this adaptation. No field performance claim is made. Establish separate Home, Examples and representative Docs baselines with three equivalent cold runs before optimizing, recording commit/dirty state, tools, device, throttling, FCP/LCP/TBT/CLS/Speed Index and compressed transfers. Verify the deployed commit and assets before reporting live scores.

The template’s instructional noindex is removed after content review. Compatibility redirects remain noindex with canonical destinations. Local checks do not establish a published deployment; this task does not publish npm or change account settings.

## Source boundaries and intentional corrections

The single maintained article tree is docs/src/content/docs. landing/src/sections owns full page blocks; shared/components owns controls and reusable presentation. shared/styles/theme.css supplies tokens; shared/lib/code-theme.mjs owns Shiki; shared/lib/mount-elements.ts owns mount cleanup. Shared DemoStyles adapts application geometry, not native gestures/animation. shared/lib/demo-files.ts formats files once.

Intentional accessibility corrections preserve the visual source: named focusable code groups, wrapping title tracks/breadcrumbs, text-relative footer columns and contextual Header/Button/ThemeToggle selectors for mobile visibility/icon geometry. Magenta was explicitly selected by the maintainer (#a32379 light, #ee9bd2 dark). Fingerprints do not prove useful content or semantic coverage. Font notices and TTF/WOFF2 source provenance remain under shared/assets/fonts; LICENSE.md covers the package and the theme.

For full framework coverage set DRAWER_FRAMEWORK_NODE_MODULES to an external installation containing the versions pinned in .github/workflows. CI installs them outside this package. React/Vue/Svelte components are compiled and exercised; Shopify Liquid and WordPress PHP fixtures test asset order, independent widgets and cleanup, not hosted deployments.

## Examples

The gallery has twenty-one presets plus `starter`, the minimal one used by Get started. Each is three files in `shared/examples/<key>/`. `Playground.astro` mounts `setup(root)`; Reset and unmounting run its cleanup and restore the authored markup. Keep `data-open` on the first control that opens the drawer, and add the example's real interaction to `site-e2e/example-steps.ts`.

Floating cards paint their own `::before` layer over a transparent panel, so the runtime's `::after` extension stays transparent. Non-snap floating geometry sets `--initial-transform` so the exit leaves the viewport; never apply it to snap examples.

The browser suite serves the production preview on port 4348; set `PACKAGE_SITE_TEST_PORT` (1024–65535) when another site's suite already listens there. Note that `reuseExistingServer` stays enabled outside CI.

For a bounded recipe follow-up, `DRAWER_RECIPE_PRESETS=wizard,independent,styled bun run site:test:browser site-e2e/site.spec.ts --grep "all rendered recipes"` executes all twelve loading/file variants of those three recipes and still verifies the full gallery inventory. Unknown preset names fail. CI and the default suite omit that filter and execute all seventy-six variants. Do not describe a filtered run as full-gallery execution.

## Workspace commands

Use `bun run --cwd landing` or `bun run --cwd docs` for app scripts and the root `site:*` commands for combined checks.

## Clean-checkout CSS resolution

Both Astro configurations must resolve the stylesheet at the query or end boundary. Test both stylesheet names with plain, ?inline and ?url requests to ensure Vite uses this checkout.

## Pages and browser checks

Keep Pages deployment separate from the full browser suite. Audit each preset separately in both themes at 320px, including full-document accessibility checks.

## Current page visibility in documentation navigation

Navigation.astro mounts docs/src/lib/navigation-scroll.ts through the existing
mountElements lifecycle. It reveals aria-current="page" within the nearest docs
scroll region on initial layout, viewport changes and navigation/font resizing.
Only the menu scrolls. The article stays in place, and this helper does not move
keyboard focus. On layout, the menu tries to place the active page toward the top using only
its scrollTop. The browser clamps that position to the natural scroll range;
last items may remain lower. Do not add padding, margins, spacers or generated
content to force alignment. Manual menu scrolling does not snap back. ResizeObservers disconnect on removal.

MobileNavigation lets Drawer focus the dialog itself (autoFocus:false), so
revealing a deep link does not leave focus on an offscreen first control. Drawer
continues to own modal isolation, focus trapping, Escape and trigger restoration.
The same mounted navigation handles recreated mobile content and responsive
changes; do not add another global scroll handler or focus trap.

The mobile dialog keeps its close control outside the scrolling native
[data-drawer-body]. The body uses the remaining flex height and reserves space
below the close control. Scroll that body, not the entire dialog, so a deep
current page cannot hide the close action. Regression coverage clicks the close
control after revealing the active link and repeats at 200% text.

## Header layout

Check the compact version badge and icon-only GitHub action from 64rem up to 75rem. Keep the accessible label, primary action and navigation on one row.

## Shared identity convention

The canonical convention lives in the template's .agents/identity.md. Runtime
READMEs share section order, manager installation blocks, API/entrypoint and
guide table roles, resource links and the maintained skill source/download.
The scaffold at site-tools/package-readme-template.md supplies the common structure;
package-specific examples and API claims remain grounded in this package.

Document, Open Graph and Twitter titles compose an unbranded subject with
` — @samline/drawer` once. Docs index uses Documentation and Examples uses Examples.
The footer credits samline explicitly, separately from npm author metadata.
Run site:check:identity against the combined artifact; keep the helper, checker/library
and scaffold synchronized when porting template changes. Browser regressions
cover title/social agreement, footer links and the real configured header name.
