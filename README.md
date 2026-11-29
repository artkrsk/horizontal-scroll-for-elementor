# Arts Horizontal Scroll for Elementor

[![Tests](https://img.shields.io/github/actions/workflow/status/artkrsk/horizontal-scroll-for-elementor/test.yml?style=flat-square&logo=githubactions&logoColor=white&label=tests)](https://github.com/artkrsk/horizontal-scroll-for-elementor/actions/workflows/test.yml)
[![Version](https://img.shields.io/wordpress/plugin/v/horizontal-scroll-for-elementor?style=flat-square&logo=wordpress&logoColor=white&label=wp.org)](https://wordpress.org/plugins/horizontal-scroll-for-elementor/)
[![Installs](https://img.shields.io/wordpress/plugin/installs/horizontal-scroll-for-elementor?style=flat-square)](https://wordpress.org/plugins/horizontal-scroll-for-elementor/)
[![Rating](https://img.shields.io/wordpress/plugin/rating/horizontal-scroll-for-elementor?style=flat-square)](https://wordpress.org/plugins/horizontal-scroll-for-elementor/reviews/)

Pinned horizontal-scroll sections for Elementor. The section holds still while its panels travel sideways as the page scrolls — and every panel is a real nested Container you design inline, not a template picked from a dropdown. Part of the free plugin collection at [artemsemkin.com/plugins/horizontal-scroll-for-elementor/](https://artemsemkin.com/plugins/horizontal-scroll-for-elementor/).

- **Pure CSS engine.** The browser's own scroll-driven animations move the track — no per-frame JavaScript, no GSAP, no jQuery. A few kilobytes of assets, loaded only on pages that use the widget.
- **Free-form panels.** Real Elementor Containers (Flexbox or Grid) on the same nested-elements foundation as Elementor's own widgets. The pin runs live in the editor canvas.
- **Responsive by design.** Vertical stacking on touch by default, a responsive Layout control keyed to your site's own breakpoints, and the same designed vertical layout in browsers without support — content is never trapped.
- **Plays well with Elementor Pro.** Scrolling Effects (element and background) are corrected to follow the horizontal ride instead of freezing; anchor links and shared URLs land on the exact panel; one-page menu highlighting tracks the panel on stage.
- **No Pro version of this plugin.** What you install is the whole product.

## Install

Requires WordPress 6.5+, PHP 8.0+, and the free [Elementor](https://wordpress.org/plugins/elementor/) plugin (Pro not required).

Install it from Plugins → Add New, or grab the zip from the [latest GitHub release](https://github.com/artkrsk/horizontal-scroll-for-elementor/releases/latest) and upload it. Then drop the **Horizontal Scroll** widget on a page and design its panels like any other Containers.

## Development

```bash
pnpm install && composer install
pnpm dev:plugin   # watch + mirror to a local WP site (DEV_TARGET in .env)
pnpm build        # release build into dist/
pnpm test         # Vitest suite
pnpm exec biome check . && pnpm exec tsc --noEmit && composer phpstan && vendor/bin/phpcs
```

The PHP suites run inside wp-env, against the built artifact:

```bash
pnpm build && pnpm exec wp-env start
pnpm exec wp-env run tests-cli --env-cwd=test-workspace -- vendor/bin/phpunit -c tests/php/phpunit.xml.dist
pnpm exec wp-env run tests-cli --env-cwd=test-workspace -- vendor/bin/phpunit -c tests/php/phpunit-no-elementor.xml.dist
```

Tests always run against the built `dist/` artifact, never repo source. The non-obvious engineering decisions are documented as why-comments at the relevant code sites — read them before refactoring.

## Integration contract

Arts Horizontal Scroll drives its pinned sections with CSS scroll-driven animations. The same timeline that moves the track is available to your own widgets and animations — this section is the complete public contract. Everything listed here is stable; everything not listed is internal and may change without notice. `window.artsHorizontalScroll.contract` (currently `1`) bumps only on breaking changes.

`window.ARTS_HS` — the name 1.4.x published — is a deprecated alias of the very same object, kept for one more release. Read `window.artsHorizontalScroll`; code that must also run against 1.4.x can fall back: `window.artsHorizontalScroll ?? window.ARTS_HS`.

### Detection

- **CSS:** scope styles with the `.arts-hs` class — it is a styling marker only.
- **JS:** `el.closest('.js-arts-hs')`. The DOM hooks are `.js-arts-hs` (section wrapper) and `.js-arts-hs__track` (the moving track). `js-` classes are never styled; `.arts-hs*` classes are never selected from JS.
- **State probe (JS):** computed `position` of `.js-arts-hs__track` — `sticky` means the horizontal engine is active, `static` means a vertical state (touch devices, a vertical Layout breakpoint, browsers without support). Re-check on resize; breakpoints belong to the site owner, don't hardcode any.

### Rule #1 — never bind naked

The named timeline exists in every state, including vertical stacks, where its progress means something entirely different (the section is then a normal tall block crossing the viewport). Always gate:

```css
/* whole-animation gate: `none` in vertical states, your animation otherwise */
.my-effect {
  animation: var(--arts-hs-animation, my-fx linear both);
  animation-timeline: --arts-hs;
  animation-range: contain 20% contain 60%;
}
```

For translation math composed with `calc()`, multiply by the state var instead — it computes to `0` in vertical states and falls back to `1` in horizontal ones:

```css
transform: translateX(calc(120px * var(--arts-hs-move, 1)));
```

### The committed surface

| Name | Meaning |
|---|---|
| `--arts-hs` | named view-timeline; resolves for every descendant of *its own* section — multiple sections never cross-talk |
| `contain 0%` → `contain 100%` | pin engage → pin release (the pinned traversal) |
| `--arts-hs-animation` | gate: `none` when vertical; invalid (your fallback wins) when horizontal |
| `--arts-hs-move` | `0` vertical / `1` horizontal multiplier |
| `--arts-hs-distance` | measured px the track travels; a server estimate until the script's first measure (the section's own layout never reads it: the runway gets its height from the track in CSS) |
| `--arts-hs-dir` | `1` default / `-1` on an RTL page (Direction: Auto) or when Direction is forced to Right to Left |
| `--arts-hs-panel-start` / `--arts-hs-panel-end` | per panel: the % window during which that panel intersects the viewport; set on each panel element, inherits into its subtree |
| `.arts-hs` / `.js-arts-hs` / `.js-arts-hs__track` | styling marker / DOM hooks |
| `arts-hs:ready` | bubbling `CustomEvent` on the wrapper once the engine boots (after its first measure); `detail: { wrapper }` |
| `arts-hs:layout` | bubbling `CustomEvent` on the wrapper whenever a measure changed the geometry or flipped between horizontal and stacked (including the first one); `detail: { wrapper, horizontal }`. A continuous window resize re-measures every frame — debounce heavy work such as trigger refreshes |
| `window.artsHorizontalScroll.getTimeline(el)` | the section timeline as a WAAPI object — see the JS path below. On the native tier the timeline's inset is fixed when it is built: when the pin offset moves (the admin-bar margin at 782px, a responsive offset) the next `getTimeline` is a new object, handed out from the `arts-hs:layout` that announces the change; animations created from the old one keep their old inset, so create them again there |
| `window.artsHorizontalScroll.getScrollTop(el)` | document scrollY that puts `el`'s panel on stage — the position anchor links scroll to; `null` outside a panel, in vertical states, or before the first measure. The section frame behind this and `getScrollRange` is read once per synchronous run, so re-reading after moving layout in the same run returns the earlier numbers — the next task reads afresh |
| `window.artsHorizontalScroll.getScrollRange(el)` | `{ start, end, onStageAtEngage, onStageAtRelease, stageTop, stageHeight, engage, release, distance, direction }` — `start`/`end` is the document scrollY window during which `el` crosses the stage (its leading edge enters → its trailing edge leaves), clamped to the pinned traversal; `onStageAtEngage` is `true` when `el` is already on stage as the pin engages — it then scrolls into view vertically, before the traversal, and its clamped `start` is the engage point rather than an entrance; an optional second argument `{ inset }` (a fraction of the stage width, e.g. `0.15`) narrows the stage from both sides, like a negative IntersectionObserver `rootMargin` — the window then opens once `el` is that far in and closes that far before it leaves, `onStageAtEngage` included — the way to map a reveal trigger point onto the sideways travel; `{ point }` (a fraction of the stage width from its left edge, clamped to `0`–`1`) replaces `inset` with a single line, so the window is when `el` contains that line and exactly one of a row of abutting panels owns it at a time; `onStageAtRelease` is `true` when `el` is still on stage as the pin releases — its clamped `end` is then the release point; `stageTop` and `stageHeight` are the pinned stage's viewport offset (the track's sticky `top`) and height; hand the numbers to your own scroll engine (e.g. ScrollTrigger `start`/`end`) and re-read them on `arts-hs:layout`; `engage` and `release` are the document scrollY of pin engage and release (the section timeline's `contain 0%` and `contain 100%`), so `(y - engage) / (release - engage)` turns any of these numbers into a timeline fraction — the way to set WAAPI `rangeStart`/`rangeEnd` (or `animation-range`) from `start`/`end`, and `getScrollTop(panel)` through the same formula is the panel's flush-on-stage point; `distance` is the px the track travels over that span and `direction` is `1`, or `-1` when the traversal is mirrored (the sign of `--arts-hs-dir`); `null` in the same cases as `getScrollTop` |
| `window.artsHorizontalScroll.mount(root)` | boots every section under `root` that is not booted yet (idempotent per section) — for a runtime that mounts content before Elementor's own `element_ready` reaches it (an AJAX visit's commit); the section is measured synchronously, so its ranges exist the moment the call returns |
| `window.artsHorizontalScroll.contract` | integer API level, currently `1` |

### Recipe: animate while your panel is on stage

```css
.my-widget {
  animation: var(--arts-hs-animation, my-reveal linear both);
  animation-timeline: --arts-hs;
  animation-range: contain var(--arts-hs-panel-start) contain var(--arts-hs-panel-end);
}

@keyframes my-reveal {
  from { opacity: 0; }
  to { opacity: 1; }
}
```

Refine within the window with `calc()`: `contain calc(var(--arts-hs-panel-start) + 5%)`.

### Recipe: speed-relative layer

Keyframe values may consume the inherited vars — a quarter-speed background drift:

```css
@keyframes my-drift {
  to {
    transform: translateX(calc(var(--arts-hs-distance, 0px) * -0.25 * var(--arts-hs-dir, 1) * var(--arts-hs-move, 1)));
  }
}
```

### Recipe: JS path (works on every tier; required under the polyfill)

In Firefox the plugin runs a shared polyfill, and descendant **CSS** bindings to `--arts-hs` are not supported there — use the timeline object instead. The same code also works in native browsers:

```js
const bind = (el) => {
  const timeline = window.artsHorizontalScroll?.getTimeline(el)
  if (!timeline) {
    return
  }
  el.animate(
    { opacity: [0, 1] },
    { timeline, rangeStart: 'contain 20%', rangeEnd: 'contain 60%', easing: 'linear', fill: 'both' }
  )
}

const el = document.querySelector('.my-widget')
const section = el?.closest('.js-arts-hs')
if (section) {
  bind(el) // null before the engine boots…
  section.addEventListener('arts-hs:ready', () => bind(el), { once: true }) // …so also listen once
}
```

Per-panel windows on this path: read the stamped vars — `getComputedStyle(panel).getPropertyValue('--arts-hs-panel-start')`.

**Caveat:** WAAPI animations bypass the CSS gate. Handle vertical states yourself — embed `var(--arts-hs-move, 1)` inside transform value strings, or cancel the animation when the state probe reports `static`.

### What works / what doesn't inside panels

**Works:** anything triggered by *becoming visible* — IntersectionObserver geometry is 2D, so it fires on horizontal entry. Entrance animations, lazyload, autoplay-on-visible, counters all behave. Elementor Pro's Scrolling Effects (element and background) are corrected by the plugin to follow the horizontal traversal, and Pro Nav Menu one-page highlighting is re-arbitrated to track the panel on stage.

**Doesn't:** your own vertical-progress math (`getBoundingClientRect().top`, scroll-event handlers) — the section is pinned, its vertical position doesn't change; bind the timeline instead. `position: fixed` / `sticky` inside panels — the moving track is their containing block.

### Don'ts

- Don't redeclare `view-timeline: --arts-hs` inside a section — it shadows the section's timeline for your subtree.
- Don't select by `.arts-hs*` classes from JS, and don't style the `js-` classes.
- Don't give any ancestor of the section a scrolling `overflow` (`hidden`, `auto`, `scroll`) — it becomes a scroll container and takes the pin and the timeline with it. `overflow: clip` is safe on either axis. On `html`/`body` the rule is subtler: either one alone is fine, because the root's overflow propagates to the viewport, but `html, body { overflow-x: hidden }` together does break it. `position: fixed` on an ancestor breaks it too. Logged into the Elementor editor, the section says so itself and names the element.
- Don't read `--arts-hs-*` vars not listed above — they're internal.

## Package entries (without WordPress)

The same engine runs on plain HTML. The repo is also the `@arts/horizontal-scroll` package (private; consume it with `link:` or a path dependency). Importing it installs nothing — the host starts it.

| Entry | What |
|---|---|
| `@arts/horizontal-scroll` | `createHorizontalScrollApp()` and the public types |
| `@arts/horizontal-scroll/contract` | constants and types only — DOM hooks, event names, `IArtsHorizontalScrollGlobal` for typing your own `Window` key |
| `@arts/horizontal-scroll/styles.scss` / `styles.css` | the engine stylesheet (`.arts-hs__panel` included, none of the Elementor rules) |

Builds that compile source select the `arts-source` condition; everything else gets `dist/esm` and `dist/types`, built with `pnpm build:library`.

```html
<div class="arts-hs js-arts-hs">
  <div class="arts-hs__sizer">
    <div class="arts-hs__track js-arts-hs__track">
      <section class="arts-hs__panel">…</section>
      <section class="arts-hs__panel">…</section>
    </div>
  </div>
</div>
```

`.arts-hs__sizer` is required: the stylesheet gives the section its height from it, so it pins before any script runs.

```js
import { createHorizontalScrollApp } from '@arts/horizontal-scroll'

const app = createHorizontalScrollApp() // { signal } ties it to your own lifetime
app.init()        // publishes window.artsHorizontalScroll, handles anchor links and page-load deep links
app.mount()       // boots every section in the document; app.mount(container) for one subtree
app.unmount(old)  // before swapping content out (AJAX); app.unmount() releases everything
app.destroy()     // terminal: e.g. in import.meta.hot.dispose
```

- **Panels** default to one stage width (`100cqw`) at zero specificity — any width you set wins; `arts-hs__panel_fit` makes a panel as wide as its content while horizontal (Fit Content). Add `arts-hs_touch-vertical` to the wrapper to stack on touch devices.
- **RTL** follows `dir="rtl"` on any ancestor.
- **Browsers without scroll-driven animations** need the shared polyfill's loader (`@arts/scroll-timeline-polyfill/loader.js`) in the page before `mount()`: set `window.__artsScrollTimelinePolyfillSrc` to the URL of its `scroll-timeline.js`, then load the loader once. Without it those browsers keep the stacked layout. Put `data-aphrodite` on the stylesheet `<link>` when you can — the polyfill's CSS layer then skips it, as it does under WordPress.

## License

GPL-3.0-or-later. Bundles [arts/scroll-timeline-polyfill](https://github.com/artkrsk/arts-scroll-timeline-polyfill), which carries a patched copy of [scroll-timeline-polyfill](https://github.com/flackr/scroll-timeline) © Flackr contributors, Apache-2.0.
