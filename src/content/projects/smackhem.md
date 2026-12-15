---
title: Smackhem
summary: "A 3D game engine for the browser: TypeScript and WebGL 2, day/night lighting, every commit benchmarked."
repo: https://github.com/ClarkGH/smackhem
stack: [TypeScript, WebGL 2.0, Vite, Vitest]
status: active
image: ../../assets/projects/smackhem.png
imageAlt: "The engine running in the browser: flat-shaded towers, cubes, pyramids and spheres on a dark plain, under a purple sunset sky with painted clouds and an orange sun on the horizon."
order: 2
---

A game engine for the browser. I wrote the renderer and the math myself.

- Explore a 3D world in the browser. The sun and moon move through a day/night cycle, and the map loads in pieces as you walk.
- Small and quick to load. I measured the size and load time of all of its roughly 300 commits, so I can tell when a change makes it slower.
- Planned before it's built. Every system gets a written design doc before it gets code, tasks are tracked as GitHub issues, and 64 test files check the engine.

## Status

Active. Exploring, lighting, sound and a first battle system all work in the browser. Next up are 2D scenes you can step into, and in the long run a version that runs outside the browser.

## Trade-offs

- **I wrote the engine instead of using one.** An existing engine would have put a game on screen much sooner. I'd have learned less, and learning is the point.
- **The game code never touches the browser.** Even drawing a cube goes through an interface, which is more code than calling WebGL directly. In return, moving to desktop should mean replacing the platform pieces, not rewriting the game. I haven't proven that with a real port yet. The [portability rules](https://github.com/ClarkGH/smackhem/blob/main/docs/portability-rules.md) are in the repo.
- **The map never makes you wait.** It loads while you walk, with no loading screen, so if you outrun it you can briefly see an empty patch.
- **Visited places stay in memory.** Walking back is instant, but memory grows as you explore. That's fine for today's small map. A bigger one needs a limit, and [what that would cost](https://github.com/ClarkGH/smackhem/blob/main/docs/systems.md) is already written down.

## Technical details

- **Rendering on WebGL 2.0.** Flat-shaded meshes (cubes, pyramids, spheres, prisms) are generated in code and lit by a sun and moon whose colors follow a time-of-day palette. The vector and matrix math is my own.
- **A quaternion camera,** so looking around never runs into gimbal lock.
- **Chunked world streaming.** Maps are split into JSON chunks named by their grid position, and they load as you explore.
- **A portable core.** Camera, collision, the game loop and the world sit behind service interfaces (renderer, input, clock, asset loader), and written portability rules keep platform code out of the core. The browser is one platform. Desktop and consoles are the long-term targets.
- **Audio, battles and scenes.** A day/night ambient bed, music, and a battle system, each specified in a design doc before any code was written.

I also benchmarked all of the project's roughly 300 commits: how big each build is (42.4 KB of JavaScript today, brotli-compressed, 19.4 KB of it at startup), and how long a cold load takes to make its first WebGL draw (about 120 ms, in software rendering and without the game's assets). It's a number for comparing commits, not a promise. The [method, raw numbers and limits](https://github.com/ClarkGH/smackhem/blob/main/docs/performance.md) are in the repo, so you don't have to take my word for it.

After more than five years of studying 3D, I can finally say I've put a pin in quaternions.
