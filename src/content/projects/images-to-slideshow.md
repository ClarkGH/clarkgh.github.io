---
title: Images to Slideshow
summary: The service that turns still images into a video slideshow with crossfades, for Shotlify. A TypeScript and Node.js API built on FFmpeg.
repo: https://github.com/ClarkGH/node_images_to_slideshow
stack: [TypeScript, Node.js, Express, FFmpeg, videoshow, zod]
status: active
image: ../../assets/projects/images-to-slideshow.png
imageAlt: "Terminal output from one run: the server starts, FFmpeg builds slideshow.mp4, and the temporary files are deleted after the response is sent."
order: 6
---

The other half of [Shotlify](/projects/shotlify/). Shotlify captures the frames in the browser, and this service turns them into a video.

- No waiting on a frozen page. You upload the frames, get a ticket back right away, and pick up the video when it's ready.
- Careful with what it's sent. Every upload is checked before anything renders it, and anything that isn't a real picture is turned away.
- Leaves nothing behind. Frames and videos are deleted once you download them, or after 30 minutes if nobody does.

The screenshot is a real run: two frames in, one slideshow out, and the cleanup after.

## Status

Active. The job API works end to end on its own, checked by tests from the pure logic up to a full upload-to-video run. Next, Shotlify's Create slideshow button starts calling it. After that, music comes back, and it gets its own FFmpeg pipeline in place of videoshow.

## Technical details

- **Jobs, not one long request.** `POST /jobs` takes the frames as a multipart upload and answers right away with a job id. `GET /jobs/:id` reports `queued`, `rendering`, `done` or `failed`, and `GET /jobs/:id/video` streams the MP4.
- **One render at a time.** A worker takes jobs in order, since FFmpeg uses the whole CPU. A full queue answers `503` with `Retry-After` before reading the upload, and a render that runs too long is stopped.
- **Uploads judged by their bytes.** Only PNG and JPEG pass, recognized by their first bytes, never by name or MIME type. A picture too large to decode safely is refused from its header.
- **FFmpeg under the hood.** It runs videoshow on fluent-ffmpeg: each frame letterboxed onto a 640×360 canvas, five seconds per image, one-second crossfades, H.264 at 25 fps. Silent for now.
- **Leaves nothing behind.** A job is deleted after its video is fully downloaded, a sweeper removes finished jobs after 30 minutes, and leftovers from an earlier run are cleared at startup.
- **Four layers of tests.** Pure logic, HTTP routes with the render faked, real FFmpeg, and a smoke run that goes from upload to a playable video.
- **Self-contained binaries.** FFmpeg and ffprobe come from npm installer packages, so nothing has to be installed on the host.
