// @vitest-environment happy-dom
// @vitest-environment-options { "settings": { "navigation": { "disableMainFrameNavigation": true } } }

import {
  computeTargetScrollY,
  getScrollRange,
  getScrollTop,
  initLoadCorrection,
  installAnchorScroll
} from '@ts/anchor-scroll'
import { afterEach, beforeAll, beforeEach, describe, expect, it, type Mock, vi } from 'vitest'
import { nth, section, setGeometry } from './support'

/**
 * Deep-linking into a panel. Elementor's anchor machinery is vertical-only and
 * every panel shares one vertical position while the section is pinned, so the
 * whole value of this module is turning a panel into a scroll POSITION. These
 * tests state the geometry rather than render it — happy-dom has no layout —
 * which is the right level anyway: what can break here is the arithmetic and
 * the guards, not the browser's box model.
 */

/** A measured section: 2000px of travel over a 2200px pin window at doc 1000. */
const measured = (over: Parameters<typeof section>[0] = {}) => {
  const built = section({
    viewport: 1000,
    trackWidth: 3000,
    runwayHeight: 3000,
    trackHeight: 800,
    docTop: 1000,
    panels: [
      { left: 0, width: 1000, id: 'one' },
      { left: 1000, width: 1000, id: 'two' },
      { left: 2000, width: 1000, id: 'three' }
    ],
    ...over
  })
  // A px value is the marker for "the engine has measured"; render() prints a
  // cqw calc() estimate into the very same property.
  built.wrapper.style.setProperty('--arts-hs-distance', '2000px')
  return built
}

// Installed once, as on a real page: the capture-phase click listener is
// attached at bundle evaluation, long before any section boots.
/** The host's editor check, as the boot hands it in; a test flips it. */
let editMode = false

beforeAll(() => {
  installAnchorScroll(new AbortController().signal, () => editMode)
})

beforeEach(() => {
  document.body.innerHTML = ''
  editMode = false
})

describe('computeTargetScrollY', () => {
  it('lands the first panel at pin engage', () => {
    const { wrapper, track, panels } = measured()

    expect(computeTargetScrollY(wrapper, track, nth(panels, 0))).toBe(1000)
  })

  it('maps a mid panel to its share of the pin window', () => {
    const { wrapper, track, panels } = measured()

    expect(computeTargetScrollY(wrapper, track, nth(panels, 1))).toBe(2100)
  })

  it('lands the last panel at pin release', () => {
    const { wrapper, track, panels } = measured()

    expect(computeTargetScrollY(wrapper, track, nth(panels, 2))).toBe(3200)
  })

  it('mirrors the traversal when the direction is inverted', () => {
    const { wrapper, track, panels } = measured({ dir: -1 })

    expect(computeTargetScrollY(wrapper, track, nth(panels, 0))).toBe(3200)
    expect(computeTargetScrollY(wrapper, track, nth(panels, 2))).toBe(1000)
  })

  it('subtracts the pin offset from the engage point', () => {
    const { wrapper, track, panels } = measured()
    track.style.top = '80px'

    // Engage happens 80px earlier, because the pin sticks 80px down.
    expect(computeTargetScrollY(wrapper, track, nth(panels, 0))).toBe(920)
  })

  it('clamps a panel that sits past the end of the travel', () => {
    const { wrapper, track, panels } = measured()
    Object.defineProperty(nth(panels, 2), 'offsetLeft', { value: 9000, configurable: true })

    expect(computeTargetScrollY(wrapper, track, nth(panels, 2))).toBe(3200)
  })

  it('defers to the browser before the engine has measured', () => {
    const { wrapper, track, panels } = measured()
    // The server-side estimate: non-empty, but not a measurement.
    wrapper.style.setProperty('--arts-hs-distance', 'calc(2 * 80cqw)')

    expect(computeTargetScrollY(wrapper, track, nth(panels, 0))).toBeNull()
  })

  it('defers to the browser in a vertical state', () => {
    const { wrapper, track, panels } = measured({ sticky: false })

    expect(computeTargetScrollY(wrapper, track, nth(panels, 0))).toBeNull()
  })

  it('defers to the browser when there is no travel', () => {
    const { wrapper, track, panels } = measured({ trackWidth: 600 })

    expect(computeTargetScrollY(wrapper, track, nth(panels, 0))).toBeNull()
  })

  it('defers to the browser when the pin window has collapsed', () => {
    const { wrapper, track, panels } = measured({ runwayHeight: 800, trackHeight: 800 })

    expect(computeTargetScrollY(wrapper, track, nth(panels, 0))).toBeNull()
  })
})

describe('getScrollTop', () => {
  it('maps an element inside a panel to that panel stage position', () => {
    measured()
    const child = document.createElement('p')
    document.getElementById('two')?.appendChild(child)

    expect(getScrollTop(child)).toBe(2100)
  })

  it('returns null outside any section', () => {
    measured()
    const orphan = document.body.appendChild(document.createElement('p'))

    expect(getScrollTop(orphan)).toBeNull()
  })

  it('returns null for the track itself', () => {
    const { track } = measured()

    expect(getScrollTop(track)).toBeNull()
  })

  it('returns null in a vertical state', () => {
    measured({ sticky: false })

    expect(getScrollTop(document.getElementById('two') as HTMLElement)).toBeNull()
  })
})

describe('getScrollRange', () => {
  /** The layout-tree links happy-dom leaves out: every panel sits in the track. */
  const linked = (over: Parameters<typeof measured>[0] = {}) => {
    const built = measured(over)
    for (const panel of built.panels) {
      Object.defineProperty(panel, 'offsetParent', { value: built.track, configurable: true })
    }
    return built
  }

  it('spans a leading panel from pin engage until it has left the stage', () => {
    const { panels } = linked()

    expect(getScrollRange(nth(panels, 0))).toEqual({
      start: 1000,
      end: 2100,
      onStageAtEngage: true,
      onStageAtRelease: false,
      stageTop: 0,
      stageHeight: 800,
      engage: 1000,
      release: 3200,
      distance: 2000,
      direction: 1
    })
  })

  it('spans a middle panel across the whole traversal', () => {
    const { panels } = linked()

    expect(getScrollRange(nth(panels, 1))).toEqual({
      start: 1000,
      end: 3200,
      onStageAtEngage: false,
      onStageAtRelease: false,
      stageTop: 0,
      stageHeight: 800,
      engage: 1000,
      release: 3200,
      distance: 2000,
      direction: 1
    })
  })

  it('starts a trailing panel when its leading edge reaches the stage', () => {
    const { panels } = linked()

    expect(getScrollRange(nth(panels, 2))).toEqual({
      start: 2100,
      end: 3200,
      onStageAtEngage: false,
      onStageAtRelease: true,
      stageTop: 0,
      stageHeight: 800,
      engage: 1000,
      release: 3200,
      distance: 2000,
      direction: 1
    })
  })

  it('measures an element nested inside a panel by its own offset and width', () => {
    const { panels } = linked()
    const child = nth(panels, 2).appendChild(document.createElement('div'))
    setGeometry(child, { offsetLeft: 200, offsetWidth: 300 })
    Object.defineProperty(child, 'offsetParent', { value: nth(panels, 2), configurable: true })

    expect(getScrollRange(child)).toEqual({
      start: 2320,
      end: 3200,
      onStageAtEngage: false,
      onStageAtRelease: true,
      stageTop: 0,
      stageHeight: 800,
      engage: 1000,
      release: 3200,
      distance: 2000,
      direction: 1
    })
  })

  it('mirrors the window when the traversal is inverted', () => {
    const { panels } = linked({ dir: -1 })

    expect(getScrollRange(nth(panels, 2))).toEqual({
      start: 1000,
      end: 2100,
      onStageAtEngage: true,
      onStageAtRelease: false,
      stageTop: 0,
      stageHeight: 800,
      engage: 1000,
      release: 3200,
      distance: 2000,
      direction: -1
    })
  })

  it('tells a panel whose edge only reaches the stage at pin engage from one already on it', () => {
    // 100vw panels: the second one's leading edge sits exactly on the stage
    // edge at engage, and a pixel of rounding either way must not count.
    const { panels } = linked({
      panels: [
        { left: 0, width: 999, id: 'one' },
        { left: 999, width: 1000, id: 'two' },
        { left: 1999, width: 1001, id: 'three' }
      ]
    })

    expect(getScrollRange(nth(panels, 1))?.start).toBe(1000)
    expect(getScrollRange(nth(panels, 1))?.onStageAtEngage).toBe(false)
  })

  it('narrows the stage from both sides by the inset fraction', () => {
    const { panels } = linked()

    // 200px in: 0.6 of the 2000px travel over the 2200px pin window.
    expect(getScrollRange(nth(panels, 2), { inset: 0.2 })).toEqual({
      start: 2320,
      end: 3200,
      onStageAtEngage: false,
      onStageAtRelease: true,
      stageTop: 0,
      stageHeight: 800,
      engage: 1000,
      release: 3200,
      distance: 2000,
      direction: 1
    })
    expect(getScrollRange(nth(panels, 1), { inset: 0.2 })).toEqual({
      start: 1220,
      end: 2980,
      onStageAtEngage: false,
      onStageAtRelease: false,
      stageTop: 0,
      stageHeight: 800,
      engage: 1000,
      release: 3200,
      distance: 2000,
      direction: 1
    })
  })

  it('counts a target less than the inset on stage at engage as entering', () => {
    const { panels } = linked({
      panels: [
        { left: 0, width: 900, id: 'one' },
        { left: 900, width: 1000, id: 'two' },
        { left: 1900, width: 1100, id: 'three' }
      ]
    })

    expect(getScrollRange(nth(panels, 1))?.onStageAtEngage).toBe(true)
    expect(getScrollRange(nth(panels, 1), { inset: 0.2 })).toMatchObject({
      start: 1110,
      onStageAtEngage: false
    })
  })

  it('mirrors the inset when the traversal is inverted', () => {
    const { panels } = linked({ dir: -1 })

    expect(getScrollRange(nth(panels, 0), { inset: 0.2 })).toEqual({
      start: 2320,
      end: 3200,
      onStageAtEngage: false,
      onStageAtRelease: true,
      stageTop: 0,
      stageHeight: 800,
      engage: 1000,
      release: 3200,
      distance: 2000,
      direction: -1
    })
  })

  it('reports the stage band and release state beside the existing window', () => {
    const { panels } = linked()

    expect(getScrollRange(nth(panels, 1))).toEqual({
      start: 1000,
      end: 3200,
      onStageAtEngage: false,
      onStageAtRelease: false,
      stageTop: 0,
      stageHeight: 800,
      engage: 1000,
      release: 3200,
      distance: 2000,
      direction: 1
    })
    expect(getScrollRange(nth(panels, 2))?.onStageAtRelease).toBe(true)
  })

  it('reports the pin frame beside the window: engage, release, travel and direction', () => {
    const { panels } = linked({ stickyTop: 80, docTop: 30 })

    expect(getScrollRange(nth(panels, 1))).toMatchObject({
      engage: 0,
      release: 2200,
      distance: 2000,
      direction: 1
    })
    expect(getScrollRange(nth(linked({ dir: -1 }).panels, 1))?.direction).toBe(-1)
  })

  it('reads the stage band from the pinned track top, not the clamped engage inset', () => {
    // The sticky top (80) exceeds the wrapper's document top (30), so the
    // engage inset clamps to 30 while the band keeps the raw 80.
    const { panels } = linked({ stickyTop: 80, docTop: 30 })

    expect(getScrollRange(nth(panels, 1))?.stageTop).toBe(80)
  })

  it('reads the pin frame once for every call a task makes on one section', () => {
    const { panels } = linked()
    const styles = vi.spyOn(globalThis, 'getComputedStyle')

    try {
      getScrollRange(nth(panels, 0))
      const afterFirst = styles.mock.calls.length
      getScrollRange(nth(panels, 1))
      getScrollRange(nth(panels, 2), { inset: 0.2 })
      getScrollTop(nth(panels, 2))

      expect(afterFirst).toBeGreaterThan(0)
      expect(styles.mock.calls.length).toBe(afterFirst)
    } finally {
      styles.mockRestore()
    }
  })

  it('answers from a fresh read once the task that made the first call is over', async () => {
    const { wrapper, panels } = linked()

    expect(getScrollRange(nth(panels, 0))?.engage).toBe(1000)
    // Same task: the memo is still serving the earlier read.
    setGeometry(wrapper, { offsetTop: 1500 })
    expect(getScrollRange(nth(panels, 0))?.engage).toBe(1000)

    await Promise.resolve()

    expect(getScrollRange(nth(panels, 0))?.engage).toBe(1500)
  })

  // point 0.25 on purpose: 0.5 is symmetric and indistinguishable from inset 0.5
  it('maps a stage point onto each panel so exactly one panel owns it at a time', () => {
    const { panels } = linked()

    expect(getScrollRange(nth(panels, 0), { point: 0.25 })).toMatchObject({
      start: 1000,
      end: 1825,
      onStageAtEngage: true,
      onStageAtRelease: false
    })
    expect(getScrollRange(nth(panels, 1), { point: 0.25 })).toMatchObject({
      start: 1825,
      end: 2925,
      onStageAtEngage: false,
      onStageAtRelease: false
    })
    expect(getScrollRange(nth(panels, 2), { point: 0.25 })).toMatchObject({
      start: 2925,
      end: 3200,
      onStageAtEngage: false,
      onStageAtRelease: true
    })
  })

  it('mirrors the stage point when the traversal is inverted', () => {
    const { panels } = linked({ dir: -1 })

    expect(getScrollRange(nth(panels, 2), { point: 0.25 })).toMatchObject({
      start: 1000,
      end: 1275,
      onStageAtEngage: true,
      onStageAtRelease: false
    })
    expect(getScrollRange(nth(panels, 1), { point: 0.25 })).toMatchObject({
      start: 1275,
      end: 2375,
      onStageAtEngage: false,
      onStageAtRelease: false
    })
    expect(getScrollRange(nth(panels, 0), { point: 0.25 })).toMatchObject({
      start: 2375,
      end: 3200,
      onStageAtEngage: false,
      onStageAtRelease: true
    })
  })

  it('clamps the point to the stage and lets it win over inset', () => {
    const { panels } = linked()
    const first = nth(panels, 0)

    expect(getScrollRange(first, { point: -2 })).toEqual(getScrollRange(first, { point: 0 }))
    expect(getScrollRange(first, { point: 7 })).toEqual(getScrollRange(first, { point: 1 }))
    expect(getScrollRange(first, { point: 0.25, inset: 0.15 })).toEqual(
      getScrollRange(first, { point: 0.25 })
    )
  })

  it('returns null outside any section', () => {
    linked()
    const orphan = document.body.appendChild(document.createElement('p'))

    expect(getScrollRange(orphan)).toBeNull()
  })

  it('returns null for the track itself', () => {
    const { track } = linked()

    expect(getScrollRange(track)).toBeNull()
  })

  it('returns null in a vertical state', () => {
    const { panels } = linked({ sticky: false })

    expect(getScrollRange(nth(panels, 1))).toBeNull()
  })

  it('returns null before the engine has measured', () => {
    const { wrapper, panels } = linked()
    wrapper.style.setProperty('--arts-hs-distance', 'calc(2 * 80cqw)')

    expect(getScrollRange(nth(panels, 1))).toBeNull()
  })
})

describe('the click path', () => {
  let scrollTo: ReturnType<typeof vi.fn>
  let pushState: Mock<(data: unknown, unused: string, url?: string | URL | null) => void>

  beforeEach(() => {
    scrollTo = vi.fn()
    pushState = vi.fn((_data: unknown, _unused: string, _url?: string | URL | null): void => {})
    vi.stubGlobal('scrollTo', scrollTo)
    vi.spyOn(history, 'pushState').mockImplementation(pushState)
  })

  const linkTo = (hash: string): HTMLAnchorElement => {
    const anchor = document.createElement('a')
    anchor.href = hash
    document.body.appendChild(anchor)
    return anchor
  }

  const click = (anchor: HTMLAnchorElement, over: MouseEventInit = {}): MouseEvent => {
    const event = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...over })
    anchor.dispatchEvent(event)
    return event
  }

  it('takes over the navigation and scrolls to the panel', () => {
    measured()
    const event = click(linkTo('#two'))

    expect(event.defaultPrevented).toBe(true)
    expect(scrollTo).toHaveBeenCalledWith({ top: 2100, behavior: 'smooth' })
    // pushState rather than assigning location.hash: a hash assignment fires a
    // native fragment scroll that would race ours under scroll-behavior: smooth.
    expect(pushState).toHaveBeenCalledWith(null, '', '#two')
  })

  it('stands down on a click another script already took', () => {
    measured()
    const take = (event: Event): void => event.preventDefault()
    window.addEventListener('click', take, { capture: true })

    click(linkTo('#two'))
    window.removeEventListener('click', take, { capture: true })

    expect(scrollTo).not.toHaveBeenCalled()
    expect(pushState).not.toHaveBeenCalled()
  })

  it('leaves modified clicks to the browser', () => {
    measured()

    for (const modifier of ['metaKey', 'ctrlKey', 'shiftKey', 'altKey'] as const) {
      const event = click(linkTo('#two'), { [modifier]: true })
      expect(event.defaultPrevented, modifier).toBe(false)
    }
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('leaves non-primary buttons alone', () => {
    measured()

    const event = click(linkTo('#two'), { button: 1 })

    expect(event.defaultPrevented).toBe(false)
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('ignores links that open in a new tab', () => {
    measured()
    const anchor = linkTo('#two')
    anchor.target = '_blank'

    expect(click(anchor).defaultPrevented).toBe(false)
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('ignores links pointing at another page', () => {
    measured()
    const anchor = linkTo('/elsewhere#two')

    expect(click(anchor).defaultPrevented).toBe(false)
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('leaves section-level anchors to the browser', () => {
    // The hash resolves inside the widget but not to a panel — native
    // behaviour is already correct there.
    const { wrapper } = measured()
    wrapper.id = 'whole-section'

    expect(click(linkTo('#whole-section')).defaultPrevented).toBe(false)
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('leaves anchors outside any section alone', () => {
    measured()
    const elsewhere = document.createElement('div')
    elsewhere.id = 'footer'
    document.body.appendChild(elsewhere)

    expect(click(linkTo('#footer')).defaultPrevented).toBe(false)
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('stands down inside the editor preview', () => {
    editMode = true
    measured()

    expect(click(linkTo('#two')).defaultPrevented).toBe(false)
    expect(scrollTo).not.toHaveBeenCalled()
  })
})

describe('the page-load correction', () => {
  let scrollTo: ReturnType<typeof vi.fn>
  let lifetime: AbortController

  beforeEach(() => {
    lifetime = new AbortController()
    // Drain any load-repass listener a previous test armed but never fired,
    // before the fixture and the spy for this one exist.
    window.dispatchEvent(new Event('load'))
    document.body.innerHTML = ''
    history.replaceState(null, '', '#')
    // A cold load is the condition this code runs in — the bundle evaluates
    // well before `load` fires. Vitest hands us a document that is already
    // complete, which would make armLoadRepass return early and the abandon
    // case below pass without exercising anything.
    Object.defineProperty(document, 'readyState', { value: 'interactive', configurable: true })
    scrollTo = vi.fn()
    vi.stubGlobal('scrollTo', scrollTo)
  })

  // Release whatever a test left armed — the host's teardown does the same.
  afterEach(() => lifetime.abort())

  /** What the host runs once its page is up (the Elementor boot: every frontend init). */
  const frontendInit = () => initLoadCorrection(lifetime.signal, () => editMode)

  it('corrects the browser landing instantly', () => {
    // The browser has already scrolled to the section top by now — every panel
    // shares that position, so it is wrong for all but the first.
    measured()
    history.replaceState(null, '', '#two')

    frontendInit()

    // `instant`, never smooth: Elementor ships `scroll-behavior: smooth`, which
    // would turn this into a visible seconds-long ease on a cold load.
    expect(scrollTo).toHaveBeenCalledWith({ top: 2100, behavior: 'instant' })
  })

  it('waits for the section to measure before trusting the geometry', () => {
    const { wrapper } = measured()
    // The server-side estimate is in place but measure() has not run.
    wrapper.style.setProperty('--arts-hs-distance', 'calc(2 * 80cqw)')
    history.replaceState(null, '', '#two')

    frontendInit()
    expect(scrollTo).not.toHaveBeenCalled()

    wrapper.style.setProperty('--arts-hs-distance', '2000px')
    wrapper.dispatchEvent(new CustomEvent('arts-hs:ready', { bubbles: true }))

    expect(scrollTo).toHaveBeenCalledWith({ top: 2100, behavior: 'instant' })
  })

  it('leaves a hash that is not a panel to the browser', () => {
    measured()
    history.replaceState(null, '', '#nowhere')

    frontendInit()

    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('stands down inside the editor preview', () => {
    editMode = true
    measured()
    history.replaceState(null, '', '#two')

    frontendInit()

    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('takes one more pass at window load', () => {
    // Layout above the section shifts as images arrive, and the browser re-runs
    // its own (wrong) fragment scroll late.
    measured()
    history.replaceState(null, '', '#two')
    frontendInit()
    scrollTo.mockClear()

    window.dispatchEvent(new Event('load'))

    expect(scrollTo).toHaveBeenCalledWith({ top: 2100, behavior: 'instant' })
  })

  it('abandons the repass once the visitor takes over scrolling', () => {
    measured()
    history.replaceState(null, '', '#two')
    frontendInit()
    scrollTo.mockClear()

    window.dispatchEvent(new Event('wheel'))
    window.dispatchEvent(new Event('load'))

    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('is not abandoned by a mere tap during load', () => {
    // touchmove, not touchstart: tapping while a phone loads is common and
    // must not cancel the correction.
    measured()
    history.replaceState(null, '', '#two')
    frontendInit()
    scrollTo.mockClear()

    window.dispatchEvent(new Event('touchstart'))
    window.dispatchEvent(new Event('load'))

    expect(scrollTo).toHaveBeenCalledWith({ top: 2100, behavior: 'instant' })
  })

  it('skips the repass entirely on an already-complete document', () => {
    // Nothing left to shift, and `load` may already have fired — arming would
    // never pay off.
    Object.defineProperty(document, 'readyState', { value: 'complete', configurable: true })
    measured()
    history.replaceState(null, '', '#two')
    frontendInit()
    scrollTo.mockClear()

    window.dispatchEvent(new Event('load'))

    expect(scrollTo).not.toHaveBeenCalled()
  })
})

describe('teardown', () => {
  it('scopes the click listener to the host signal', () => {
    const lifetime = new AbortController()
    const add = vi.spyOn(document, 'addEventListener')

    installAnchorScroll(lifetime.signal)

    expect(add).toHaveBeenCalledWith('click', expect.any(Function), {
      capture: true,
      signal: lifetime.signal
    })
  })

  it('never corrects for a host that is already gone', () => {
    const scrollTo = vi.fn()
    vi.stubGlobal('scrollTo', scrollTo)
    measured()
    history.replaceState(null, '', '#two')
    const lifetime = new AbortController()
    lifetime.abort()

    initLoadCorrection(lifetime.signal)

    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('drops a correction still waiting for its section once the host goes', () => {
    const scrollTo = vi.fn()
    vi.stubGlobal('scrollTo', scrollTo)
    const { wrapper } = measured()
    wrapper.style.setProperty('--arts-hs-distance', 'calc(2 * 80cqw)')
    history.replaceState(null, '', '#two')
    const lifetime = new AbortController()
    initLoadCorrection(lifetime.signal)

    lifetime.abort()
    wrapper.style.setProperty('--arts-hs-distance', '2000px')
    wrapper.dispatchEvent(new CustomEvent('arts-hs:ready', { bubbles: true }))

    expect(scrollTo).not.toHaveBeenCalled()
  })
})
