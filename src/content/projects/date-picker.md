---
title: Date Picker
summary: A calendar date picker built to work by mouse, keyboard or screen reader. Built as a Lit web component and tested against WCAG 2.2 AA.
repo: https://github.com/ClarkGH/date-picker
stack: [TypeScript, Lit, Floating UI, Vitest, Playwright, axe]
status: done
image: ../../assets/projects/date-picker.png
imageAlt: "The picker open in dark mode under a field reading 11/03/2026: a November 2026 calendar with the 3rd filled in blue as the selected day, a white focus outline on the 4th, and the 24th in bold as today."
order: 1
demo: date-picker
---

A consistent date picker that looks and works the same in every browser, unlike the built-in HTML date input. Date pickers look like a weekend project, though in practice they're more of a lesson in humility. [Available on npm](https://www.npmjs.com/package/consistent-date-picker).

- Works with only a keyboard. Full navigation using arrow keys, Page Up/Down, Home/End, and Escape.
- Behaves like a normal form field. Submits, validates, resets, and disables natively inside standard HTML forms.
- Gives clear error messages. Automatically formats loose input (like 4/3/2023) and explains invalid dates specifically.

## Status

Done for now. It works well with the Orca screen reader on Linux, though NVDA and VoiceOver are still untested, and the typed format is US-only (MM/DD/YYYY) regardless of locale. There's a minor UI "feature" where cells will expand in height, can you reproduce it?

## Trade-offs

- **It replaces something browsers give you for free.** The built-in date input needs no JavaScript, and phones open their own picker for it. This one looks and works the same everywhere, but it's more to download and more for me to maintain. If the built-in one is good enough for your form, use it.
- **One typed format.** 04/03/2023 is April 3 in the US and March 4 in much of the world, so the picker doesn't guess. It only reads MM/DD/YYYY. Month and weekday names can be translated, but the typed format can't change yet.
- **Page styles can't reach inside.** As a web component, it won't break when a site's CSS changes. The catch is that you can only restyle the parts I chose to expose.

The [full list of decisions](https://github.com/ClarkGH/date-picker/blob/main/docs/date-picker.md#decisions) is in the repo, with the why for each.

## Technical details

- **Keyboard support** following the WAI-ARIA date picker pattern: arrow keys, Page Up and Page Down, Home and End, and Escape, with focus going back where it came from.
- **Works in forms.** It submits, validates, resets and disables like a native input, which an input inside a web component doesn't do on its own.
- **Forgiving input, specific errors.** 4/3/2023 becomes 04/03/2023, and a bad date says what's wrong, like "February 2023 has 28 days."
- **Restylable.** Colors come from CSS custom properties (`--consistent-date-picker-accent`, `--consistent-date-picker-background` and others), so a site can match its own theme.
- **Checked in a real browser.** Playwright and axe check it against WCAG 2.2 AA in light and dark mode, plus what a fake DOM can't see: focus rings, 400% zoom, and the page not jumping when the calendar opens.
- **Date math that survives daylight saving time.** The tests run in São Paulo's time zone, where midnight once didn't exist.

The repo also has a write-up of [the problems most hand-built date pickers run into](https://github.com/ClarkGH/date-picker/blob/main/docs/pitfalls.md), and which ones this one ran into first.

