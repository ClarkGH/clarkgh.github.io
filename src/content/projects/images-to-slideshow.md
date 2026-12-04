---
title: Images to Slideshow
summary: The service that turns still images into a video slideshow with crossfades, for Shotlify. A TypeScript and Node.js API built on FFmpeg.
repo: https://github.com/ClarkGH/node_images_to_slideshow
stack: [TypeScript, Node.js, Express, FFmpeg, Docker, zod]
status: active
image: ../../assets/projects/images-to-slideshow.png
imageAlt: "Terminal output from one run: the server starts, FFmpeg builds slideshow.mp4, and the temporary files are deleted after the response is sent."
order: 6
---

The other half of [Shotlify](/projects/shotlify/). Shotlify captures the frames in the browser, and this service turns them into a video.

- No waiting on a frozen page. You upload the frames, get a ticket back right away, and pick up the video when it's ready.
- Careful with what it's sent. Every upload is checked before anything renders it, and anything that isn't a real picture is turned away.
- Leaves nothing behind. Frames and videos are deleted once you download them, or after a while if nobody does.

The screenshot is a real run: two frames in, one slideshow out, and the cleanup after.

## Status

Active. It works end to end with Shotlify locally: Create slideshow uploads the frames, and the finished video comes back to watch and download. It now has its own FFmpeg pipeline in place of videoshow. Next, music comes back.

## Technical details

- **Jobs, not one long request.** `POST /jobs` takes the frames as a multipart upload and answers right away with a job id. `GET /jobs/:id` reports `queued`, `rendering`, `done` or `failed`, and `GET /jobs/:id/video` streams the MP4.
- **One render at a time.** A worker takes jobs in order, since FFmpeg uses the whole CPU. A full queue answers `503` with `Retry-After` before reading the upload, and a render that runs too long is stopped.
- **Uploads judged by their bytes.** Only PNG and JPEG pass, recognized by their first bytes, never by name or MIME type. A picture too large to decode safely is refused from its header.
- **Its own FFmpeg pipeline, in two passes.** First each frame is letterboxed onto a 640×360 canvas, one at a time. Then the fitted frames are joined with one-second crossfades, five seconds per image, H.264 at 25 fps. Each picture is decoded once, which keeps big phone photos fast. Silent for now.
- **Leaves nothing behind.** A job is deleted after its video is fully downloaded, a sweeper removes finished jobs once they expire, and leftovers from an earlier run are cleared at startup.
- **Four layers of tests.** Pure logic, HTTP routes with the render faked, real FFmpeg, and a smoke run that goes from upload to a playable video. The smoke run also checks that a broken frame fails quickly, and it runs again inside the container.
- **FFmpeg from the system, or from Docker.** It uses the FFmpeg installed on the machine and checks at startup that it has what rendering needs. The Docker image brings its own FFmpeg and runs as a non-root user on a read-only filesystem.
