# Changelog

## 1.6.1 – December 1, 2026

* improved: developers using the library outside WordPress get an engine that no longer looks for Elementor; the plugin now tells it when a page is open in the editor.

## 1.6.0 – November 29, 2026

* added: for theme developers – panels in sections built outside Elementor can use the arts-hs__panel_fit class to be as wide as their content while the section scrolls sideways and fill the section once stacked.

## 1.5.2 – November 21, 2026

* improved: pressing Tab to a link or button inside a pinned section now scrolls the page so the focused control comes on stage, instead of leaving it out of sight.
* improved: confirmed compatibility with WordPress 7.2.
* fixed: panel links and one-page menu items whose address contains a stray percent sign, such as #100%, now scroll to the right panel instead of the section start.

## 1.5.1 – November 15, 2026

* fixed: the section's panel markup is no longer stored in the page's searchable text, so site search no longer matches code from inside the widget.

## 1.5.0 – November 2, 2026

* added: a Fit Content option on each panel, for panels that should be as wide as what's inside them – no more typing max-content into the Width field.
* improved: pages with many panels load and resize noticeably faster, with far less work done while the browser lays out the section.
* improved: for theme developers – getTimeline() now stays in step with the section when the admin bar or sticky offset changes, and getScrollTop() and getScrollRange() answer faster.
* fixed: on tablets and touch devices, panels sized to their content no longer collapse or run past the screen when the section stacks – every panel now fills the section once stacked.
* fixed: on Elementor versions without nested elements, the plugin no longer causes a fatal error when editing Containers.

## 1.4.5 – October 29, 2026

* added: for theme developers – a mount(root) call lets scripts that load content before Elementor is ready start horizontal scroll sections on it.
* improved: the section now gets its full scroll height right from the first paint, so large parallax images inside it no longer jump when the page finishes loading.
* fixed: on phones, sections inside stacked containers no longer reserve far too much empty space below them.
* fixed: for logged-in users who see the WordPress admin bar, the section now starts pinning at the right moment instead of slightly late at the top of the page.
* fixed: one-page menu links that point to a panel now light up correctly on phones and other stacked layouts.

## 1.4.4 – October 27, 2026

* improved: for theme developers – getScrollRange() now also reports where pinning starts and ends, how far the panels travel and in which direction, so a theme can place its own scroll effects on the section’s timeline.
* fixed: in Firefox, scroll-driven animations on elements inside a pinned section keep playing while it’s pinned, as they do in Chrome and Safari – before, they froze until the section released.
* fixed: in Firefox, scroll-driven effects no longer run slightly early for logged-in users who see the WordPress admin bar.

## 1.4.3 – October 21, 2026

* improved: for theme developers – getScrollRange() can now follow a single point on screen, such as a sticky header’s center, to tell which panel sits under it, and reports whether an element is still on stage when pinning ends and where the pinned section sits.

## 1.4.2 – October 13, 2026

* improved: for theme developers – the scripting interface now lives at window.artsHorizontalScroll; the old window.ARTS_HS name keeps working as an alias for one more release.

## 1.4.1 – October 7, 2026

* improved: for theme developers – getScrollRange() now identifies elements already visible when pinning starts and supports an inset for timing reveal effects farther inside the section’s edges.
* fixed: content overflowing the last panel no longer extends the pinned scroll distance or throws off panel-link destinations and custom scroll-effect timing.
* fixed: panel links no longer start a competing scroll when a theme or another plugin has already taken over the click.

## 1.4.0 – September 26, 2026

* added: links to a panel now land exactly on it in themes that run their own smooth scrolling, such as [Rhye](https://artemsemkin.com/themes/rhye/) – menu links, buttons and links shared with a #panel address.
* added: for theme developers – getScrollRange() and an arts-hs:layout event let a theme's own scroll effects follow the sideways movement inside panels (see the Integration contract in the plugin's README).
* fixed: on sites with AJAX page transitions that start Elementor only once, a horizontal section on a page you reach through a transition now sets itself up fully – before, it could end too early or too late, and in Firefox it stayed a vertical stack.
* fixed: in Firefox, pages with a horizontal section no longer flash unstyled for a moment – e.g. a header jumping out of place – while loading or after an AJAX page transition.

## 1.3.2 – September 23, 2026

* fixed: adding or removing a panel in the Elementor editor no longer triggers error messages in the browser console – panels were always added and removed correctly.

## 1.3.1 – September 23, 2026

* fixed: resizing the browser window no longer triggers a harmless "ResizeObserver loop" error message – the page itself always displayed correctly.

## 1.3.0 – September 9, 2026

* added: the Elementor editor now tells you when a pinned section can't pin, and names the element responsible – usually overflow-x: hidden set on both html and body. The notice shows only in the editor and clears itself once the rule is gone.
* fixed: one-page menu highlighting keeps working after an AJAX page transition – the menu now follows panels in sections loaded after the first page.
* fixed: sites with AJAX page transitions no longer accumulate leftover scroll watchers from previous pages.

## 1.2.1 – August 28, 2026

* fixed: panels carry their own on-stage range in the Elementor editor again – effects built on that range now preview exactly as they behave on the published page.
* fixed: the Pin Top Offset is respected in the editor preview – the section engages where it does on the live page instead of a little early.

## 1.2.0 – August 20, 2026

* improved: the pinned section now lives inside Elementor's standard widget wrapper instead of replacing it – themes and add-ons that expect regular widget markup see it.
* fixed: the Advanced tab works again – margin, padding, background, border, shadow, and transform apply to the section on sites where Elementor's Optimized Markup experiment is off.
* fixed: pages saved with earlier versions refresh on their own – the plugin clears Elementor's CSS and element cache once after updating, no "Regenerate CSS & Data" needed.

## 1.1.0 – August 20, 2026

* added: an Auto option for the Direction control, now the default – the section follows the page's language direction, so right-to-left sites mirror automatically.
* improved: the plugin page now covers right-to-left and multilingual support – WPML, Polylang, TranslatePress, and Weglot work without setup.
* fixed: right-to-left pages no longer pin a blank section – panels lay out and travel the correct way.

## 1.0.3 – August 20, 2026

* improved: documentation only – the plugin page now covers what works without Elementor Pro, how the widget differs from Pro's Horizontal Scroll motion effect, and which control sets the scroll pacing.

## 1.0.2 – August 20, 2026

* improved: the widget now sits in Elementor's Layout category, next to Container and Grid.
* improved: a clearer widget icon in the Elementor panel.

## 1.0.1 – August 13, 2026

* improved: confirmed compatibility with WordPress 7.1.

## 1.0.0 – July 20, 2026

Initial release.
