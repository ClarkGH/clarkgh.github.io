---
title: Images to Slideshow
summary: The service that turns still images into a video slideshow with transitions and music, for Shotlify. A TypeScript and Node.js API built on FFmpeg.
repo: https://github.com/ClarkGH/node_images_to_slideshow
stack: [TypeScript, Node.js, Express, FFmpeg, Docker, zod]
status: paused
image: ../../assets/projects/images-to-slideshow.png
imageAlt: "Terminal output from one run: the server starts and renders a job of four frames, while curl uploads four Mars photos, a song and the settings, checks the job until it is done, downloads slideshow.mp4, then gets not found because the job deleted itself. ffprobe shows a 1280 by 720 H.264 video with AAC audio, 16 seconds long."
order: 8
---

The other half of [Shotlify](/projects/shotlify/). Shotlify captures the frames in the browser, and this service turns them into a video.

- No waiting on a frozen page. You upload the frames, get a ticket back right away, and pick up the video when it's ready.
- Careful with what it's sent. Every upload is checked before anything renders it, and anything that isn't a real picture is turned away.
- Leaves nothing behind. Frames and videos are deleted once you download them, or after a while if nobody does.

The screenshot is a real run: four frames and a song in, one slideshow out, and the cleanup after.

## Status

Paused. It works end to end with Shotlify locally: Create slideshow uploads the frames, and the finished video comes back to watch and download. It now has its own FFmpeg pipeline in place of videoshow.

## Technical details

- **Jobs, not one long request.** `POST /jobs` takes the frames as a multipart upload and answers right away with a job id. `GET /jobs/:id` reports `queued`, `rendering`, `done` or `failed`, and `GET /jobs/:id/video` streams the MP4.
- **One render at a time.** A worker takes jobs in order, since FFmpeg uses the whole CPU. A full queue answers `503` with `Retry-After` before reading the upload, and a render that runs too long is stopped.
- **Uploads judged by their bytes.** Only PNG and JPEG pass, recognized by their first bytes, never by name or MIME type. A picture too large to decode safely is refused from its header. Songs are checked the same way: an MP3, or an Ogg file holding real audio, recognized by its bytes after skipping any tag.
- **Its own FFmpeg pipeline, in two passes.** First each frame is letterboxed onto a canvas whose size is set on the server, one at a time. Then the fitted frames are joined with the transition the job asked for (a crossfade by default), with each photo held for the chosen time, in H.264. If a song comes with the job, it loops to fill the video and fades out at the end. Each picture is decoded once, which keeps big phone photos fast.
- **Leaves nothing behind.** A job is deleted after its video is fully downloaded, a sweeper removes finished jobs once they expire, and leftovers from an earlier run are cleared at startup.
- **Four layers of tests.** Pure logic, HTTP routes with the render faked, real FFmpeg, and a smoke run that goes from upload to a playable video. The smoke run also checks that a broken frame fails quickly, and it runs again inside the container.
- **FFmpeg from the system, or from Docker.** It uses the FFmpeg installed on the machine and checks at startup that it has what rendering needs. The Docker image brings its own FFmpeg and runs as a non-root user on a read-only filesystem.
