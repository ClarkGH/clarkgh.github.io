---
title: Cycle Timer
summary: A timer with visual cycles that deplete as time does. It's a WCAG 2.2 AA-compliant HTML web component, and it keeps track of time in a background tab.
repo: https://github.com/ClarkGH/cycle-timer
stack: [TypeScript, Web Components, Web Audio, Vite, Vitest, Playwright, axe]
status: active
image: ../../assets/projects/cycle-timer.png
imageAlt: "The timer running at 1 hour, 4 minutes and 42 seconds: a blue seconds ring about two-thirds full around a white ring that's nearly full, with Reset, Pause and Sound buttons above four buttons that add or remove an hour or a minute."
beforeImage: ../../assets/projects/cycle-timer-2015.png
beforeImageAlt: "The 2015 Tron Timer: its name in outlined blue letters on a black page, a 30 inside a blue ring and a white ring, and three unlabeled controls under it: a power symbol, a play triangle, and a plus over a minus."
beforeCaption: "Before: the 2015 version."
order: 7
demo: cycle-timer
---

A countdown timer paying homage to Tron's light cycles. The above example is set to 1:05 on purpose to show the minutes scale to the remaining seconds.

- Add or remove a minute or an hour at a time, up to almost 24 hours.
- Works with only a keyboard, and with a screen reader, which hears the time in words and gets one announcement when it's done.
- Plays a short chime at the end, which you can turn off.
- Follows this site's light and dark theme.

## Status

Active. It works here, the automated checks pass in Chrome, Firefox and Safari's engine, and it passed a run-through with a real screen reader (Orca).

## What changed

Keeping the 2015 version as a benchmark shows growth. It was a pre-ES2015 timer: built on an Express server, using jQuery and canvas rings. It only worked with a mouse, its buttons were drawn shapes with no names, and it ran slow in a background tab. Reset went to 29:59 and drew a power symbol, and the most you could set was an hour.

The rebuild keeps the original look and feel, but rebuilds the foundation: one web component with no dependencies, hours, and the same checks the date picker gets. No more jQuery.

## Technical details

- **A plain custom element, no framework.** Its markup is built once and each second only changes the digits and two ring lengths, so a framework would have had little to do. Visitors download about 7 KB, gzipped.
- **Time that doesn't drift.** The time left comes from a stored end time, not from counting ticks, so a background tab that delays the ticks catches up the moment it's visible. Pausing keeps the part-second already used, so quick pause and resume never hands time back.
- **Text that always fits the ring.** The digits sit in fixed-width boxes, step down in size when hours appear, and scale with the ring through container units. A browser test puts the widest value at every size step inside the ring, in Chrome, Firefox and WebKit, at desktop and phone widths.
- **A chime booked ahead.** The end sound is scheduled on the Web Audio clock when you press Start, so it plays on time even when the page's own timers are slowed down.
- **Restyled from outside.** Colors and fonts come from custom properties, which is how this page matches its theme. A spec checks every color pair against WCAG contrast, and Windows High Contrast mode gets its own rules.
- **Checked by machine, then by hand.** axe runs in every state, theme and width; tests also cover the keyboard order, focus rings, target sizes and 400% zoom. One check breaks a color on purpose to prove axe would notice.
- **It fits this site's security policy:** no inline styles or scripts, and the font and script load only on this page.
