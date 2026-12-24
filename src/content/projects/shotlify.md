---
title: Shotlify
summary: Pause your videos on the moments you want and turn them into a slideshow. Built with Next.js and React, and redesigned to work for everyone.
repo: https://github.com/ClarkGH/shotlify
stack: [Next.js, React, TypeScript, Tailwind CSS, Vitest, Playwright, axe]
status: paused
image: ../../assets/projects/shotlify.png
imageAlt: "The workspace: a Mars rover video paused on a rocky landscape with a Capture this frame button, Video and Music menus with Add and Remove buttons beside it, six numbered frames with arrow buttons to reorder them, and a Timing and transitions section with Time per photo set to 4 seconds, Transition set to Circle and a preview with a Play button, above a Create slideshow button."
beforeImage: ../../assets/projects/shotlify-2023.png
beforeImageAlt: "The 2023 landing page: the Shotlify name in a red-to-blue gradient, links to Home, Videos and Images, and a welcome message."
beforeCaption: "Before: the 2023 version."
order: 6
---

Drop in one or more videos, pause on the moment you want, and capture it as a still. Your own photos can go in alongside the captures, and you can pick a song, how long each photo shows and the transition between them. Think wedding videos, without paying someone to cut one together.

Try it at [slideshow-sigma.vercel.app](https://slideshow-sigma.vercel.app/).

- Capture any moment from your videos, or add your own photos.
- Put the frames in order by dragging them, or with arrow buttons if dragging isn't an option.
- Add your own song, and pick how long each photo stays up and how it moves to the next one, with a preview of each transition.
- Works with a keyboard and a screen reader, and on phone-sized screens.
- Nothing is kept. Your videos stay in your browser, and the frames and song sent to make the slideshow are deleted once you download it, or after a while if you don't.

## Status

Paused. Capturing and ordering frames work on the live site. Create slideshow works end to end locally with [Images to Slideshow](/projects/images-to-slideshow/), but the button stays off on the live site because the render service isn't hosted.

## What changed

The 2023 version worked, but it split the job across separate pages for videos and images, so you couldn't see a video and your frames at the same time. The redesign puts everything on one page: the player, your videos, and the frames in the order they'll play, with one button at the end.

## Technical details

- **One page, plain logic.** The workspace (video list, player, frame strip) keeps its state in a pure reducer, and the logic lives in plain modules with no React, each with its own spec.
- **Reordering without a library.** Dragging uses Pointer Events directly, and the move buttons make dragging optional (WCAG 2.5.7).
- **Captures are re-encoded** as JPEGs, which drops the metadata a camera can embed, like location.
- **Accessibility checked by a script, not just by eye.** `pnpm a11y` runs axe on every page state at desktop and phone widths, walks the whole page by keyboard, and checks focus rings, target sizes, text spacing and screen reader announcements. It's backed up by a pass with a real screen reader (Orca).
- **Making the slideshow.** The browser sends the frames straight to the render service with an upload progress bar, then checks on the job every few seconds until the video is ready. Reloading the page mid-render picks the same job back up, and a failed upload waits for you instead of retrying blindly, so it never makes two videos.
- **Previews made from the real list.** A script renders each transition's preview with FFmpeg from the same list the render service accepts, so the menu can't offer one it would refuse.
- **A current toolchain and a Content Security Policy.** The 2023 app was upgraded to Next.js 16, React 19 and pnpm, and it sends a strict CSP: no inline or third-party scripts.
- **A smoke test** builds the production app, loads it in headless Chromium, and fails if the CSP is missing or the page doesn't hydrate.
