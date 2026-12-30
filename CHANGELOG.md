# Changelog

## 1.6.1 – December 1, 2026

* improved: for developers – outside WordPress the library no longer looks for Elementor.

## 1.6.0 – November 29, 2026

* added: for developers – arts-hs__panel_fit makes a non-Elementor panel fit its content.
* added: for developers – a panel with that class fills the section once it stacks.

## 1.5.2 – November 21, 2026

* improved: pressing Tab now scrolls to the focused link or button in a pinned section.
* improved: confirmed compatibility with WordPress 7.2.
* fixed: links to a panel with a stray percent sign, such as #100%, now reach the panel.

## 1.5.1 – November 15, 2026

* fixed: site search no longer matches code from inside the widget.

## 1.5.0 – November 2, 2026

* added: a Fit Content option on each panel makes it as wide as what's inside it.
* improved: pages with many panels load and resize noticeably faster.
* improved: for developers – getScrollTop() and getScrollRange() answer faster.
* fixed: on tablets and touch devices, panels sized to their content no longer collapse.
* fixed: stacked panels now fill the section instead of running past the screen.
* fixed: for developers – getTimeline() follows changes of the admin bar or sticky offset.

## 1.4.5 – October 29, 2026

* added: for developers – mount(root) starts sections in content loaded before Elementor.
* improved: large parallax images in a section no longer jump once the page has loaded.
* fixed: on phones, sections in stacked containers no longer leave a large gap below them.
* fixed: with the admin bar showing, the sideways movement no longer starts slightly late.
* fixed: with the admin bar showing, panel links no longer stop slightly short.
* fixed: one-page menu links to panels now light up on phones and other stacked layouts.

## 1.4.4 – October 27, 2026

* improved: for developers – getScrollRange() also reports where pinning starts and ends.
* improved: for developers – getScrollRange() also reports travel distance and direction.
* fixed: in Firefox, scroll-driven animations inside a pinned section no longer freeze.
* fixed: in Firefox, scroll effects no longer run slightly early with the admin bar shown.

## 1.4.3 – October 21, 2026

* improved: for developers – getScrollRange() can find the panel under a sticky header.
* improved: for developers – getScrollRange() tells if an element is in view at pin end.
* improved: for developers – getScrollRange() reports where the pinned section sits.

## 1.4.2 – October 13, 2026

* improved: for developers – the scripting interface is now window.artsHorizontalScroll.
* improved: for developers – the old window.ARTS_HS name still works but will be removed.

## 1.4.1 – October 7, 2026

* improved: for developers – getScrollRange() tells if an element is in view at pin start.
* improved: for developers – getScrollRange() takes an inset to time reveals further in.
* fixed: content overflowing the last panel no longer makes the pinned scroll too long.
* fixed: content overflowing the last panel no longer throws off panel links.
* fixed: panel links no longer compete with a theme or plugin that handles the click.

## 1.4.0 – September 26, 2026

* added: themes with smooth scrolling, such as [Rhye](https://artemsemkin.com/themes/rhye/), can land links exactly on a panel.
* added: for developers – getScrollTop() returns the scroll position of a panel.
* added: for developers – getScrollRange() returns when an element crosses the stage.
* added: for developers – an arts-hs:layout event reports changes to the section's layout.
* fixed: sections no longer end too early or too late after some AJAX page transitions.
* fixed: in Firefox, sections no longer stay stacked after some AJAX page transitions.
* fixed: in Firefox, pages with a section no longer flash unstyled on load or transition.
* fixed: in Firefox, scroll-driven CSS effects written without a duration now play.

## 1.3.2 – September 23, 2026

* fixed: adding or removing a panel in the editor no longer logs errors in the console.

## 1.3.1 – September 23, 2026

* fixed: resizing the browser no longer triggers a harmless "ResizeObserver loop" error.

## 1.3.0 – September 9, 2026

* added: the Elementor editor shows a notice when a section can't pin.
* added: the notice names the element to fix, often html and body with overflow-x: hidden.
* fixed: one-page menu highlighting keeps working after an AJAX page transition.
* fixed: scroll watchers from earlier pages no longer pile up after AJAX transitions.

## 1.2.1 – August 28, 2026

* fixed: effects timed to a panel now preview in the editor as on the published page.
* fixed: the editor preview respects Pin Top Offset instead of pinning a little early.

## 1.2.0 – August 20, 2026

* improved: the section now uses Elementor's standard widget wrapper, as add-ons expect.
* fixed: Advanced tab settings now apply with Elementor's Optimized Markup experiment off.
* fixed: Elementor's cache is cleared once after the update, so saved pages refresh.

## 1.1.0 – August 20, 2026

* added: an Auto option for Direction that follows the page's language direction.
* improved: Auto is the new default, so right-to-left sites mirror on their own.
* fixed: right-to-left pages no longer pin a blank section.

## 1.0.3 – August 20, 2026

* improved: the plugin page now explains what works without Elementor Pro.

## 1.0.2 – August 20, 2026

* improved: the widget is now in Elementor's Layout category, next to Container and Grid.
* improved: a clearer widget icon in the Elementor panel.

## 1.0.1 – August 13, 2026

* improved: confirmed compatibility with WordPress 7.1.

## 1.0.0 – July 20, 2026

Initial release.
