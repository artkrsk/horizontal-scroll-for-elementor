import { execSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * Seeds the site the specs run against.
 *
 * The main fixture is dev/seed/demo-page.php — the same script the wp.org
 * Live Preview blueprint inlines, deliberately rather than a purpose-built
 * one: it is already idempotent and WP_CLI-guarded, and pointing both
 * consumers at it means a page that stops rendering breaks the suite and the
 * shop-window preview together, on the same signal. The demo keeps its design,
 * so the panel-width cases it does not carry (Layout vertical on tablet, a Fit
 * Content panel, a legacy typed `max-content` Width, a boxed panel) live on a
 * second, purpose-built page: tests/e2e/fixtures/stacking-page.php. Its two
 * controls in the track wait on an entrance animation, out of the tab order
 * until revealed, so the keyboard-focus cases get a third:
 * tests/e2e/fixtures/keyboard-page.php.
 *
 * No login here. Every spec is a frontend visitor, which is also the state the
 * pin math is tuned for — an admin bar shifts the sticky offset.
 */
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

/** test-workspace is the repo root, mounted by .wp-env.json. */
const SEED = '/var/www/html/test-workspace/dev/seed/demo-page.php'
const STACKING_FIXTURE = '/var/www/html/test-workspace/tests/e2e/fixtures/stacking-page.php'
const KEYBOARD_FIXTURE = '/var/www/html/test-workspace/tests/e2e/fixtures/keyboard-page.php'

const wp = (command: string): string =>
  execSync(`pnpm exec wp-env run cli -- ${command}`, {
    cwd: ROOT,
    timeout: 120000
  }).toString()

export default function globalSetup(): void {
  // wp-env activates .wp-env.json's plugins one `wp plugin activate` after another, and WP-CLI 3
  // loads wp-admin for each: Elementor's getting-started redirect, armed by its own activation,
  // ends the next call with exit 0 before this plugin is activated. The redirect fires once.
  wp('wp plugin activate horizontal-scroll-for-elementor')

  // The specs address the demo page by its pretty permalink (/ahs-demo/).
  wp("wp rewrite structure '/%postname%/' --hard")
  wp('wp rewrite flush')

  const seeded = wp(`wp eval-file ${SEED} --user=1`)
  console.log(`[e2e] ${seeded.trim()}`)

  for (const fixture of [STACKING_FIXTURE, KEYBOARD_FIXTURE]) {
    console.log(`[e2e] ${wp(`wp eval-file ${fixture} --user=1`).trim()}`)
  }

  // Repeats the seed's delete of Elementor's activation-redirect transient.
  try {
    wp('wp transient delete elementor_activation_redirect')
  } catch {
    // Absent on an already-onboarded site, which is the normal case.
  }
}
