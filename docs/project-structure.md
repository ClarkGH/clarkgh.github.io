# Project Structure

## Table of Contents

- [Naming conventions](#naming-conventions)
- [Project directory structure](#project-directory-structure)
- [Outside src](#outside-src)
- [Testing](#testing)
- [Navigation](#navigation)

## Naming conventions

- TS files use camel case (`themeInit.ts`). Astro components use Pascal case (`LearnMenu.astro`).
- Pages follow Astro's file-based routing: the file path is the URL.
- Project Markdown files are named for their URL slug (`vector-rag-nuxt.md` → `/projects/vector-rag-nuxt/`).
- Specs sit next to the code they test, named `*.spec.ts`.

## Project directory structure

```
src/
├── assets/
│   ├── fonts/                     # Piazzolla TTFs for the social card; build-only, never shipped
│   │   ├── OFL.txt                # the fonts' license (SIL Open Font License), kept with them
│   │   ├── Piazzolla-Italic-Variable.ttf
│   │   └── Piazzolla-Variable.ttf
│   ├── headshot.png               # Clark's photo on the resume page
│   └── projects/                  # screenshots; Astro resizes them and serves WebP
│       ├── cycle-timer-2015.png   # the 2015 version, shown as "Before" for comparison
│       ├── cycle-timer.png
│       ├── date-picker.png
│       ├── images-to-slideshow.png
│       ├── recall-match.png
│       ├── shotlify-2023.png      # the 2023 version, shown as "Before" for comparison
│       ├── shotlify.png
│       ├── smackhem.png
│       ├── springvue.png
│       └── vector-rag-nuxt.png
├── components/
│   ├── CycleTimerDemo.astro       # the live timer on its project page: script, font, theme mapping
│   ├── DatePickerDemo.astro       # example date picker (from npm) on its project page: form, theme mapping
│   ├── LearnMenu.astro            # the learning menu: a side sheet of free resources
│   └── Wireframe.astro            # the hero figure: canvas, caption, spin toggle
├── content/
│   ├── resume.md                  # the resume's body, imported by pages/resume.astro
│   └── projects/                  # one Markdown file per project
│       ├── cycle-timer.md
│       ├── date-picker.md
│       ├── images-to-slideshow.md
│       ├── recall-match.md
│       ├── shotlify.md
│       ├── smackhem.md
│       ├── springvue.md
│       └── vector-rag-nuxt.md
├── layouts/
│   └── Base.astro                 # <head>, header, footer, menu wiring, theme toggle
├── lib/
│   ├── cspAudit.spec.ts
│   ├── cspAudit.ts                # the CSP check's rules, run by scripts/checkCsp.mjs
│   ├── datePickerDemo.spec.ts
│   ├── datePickerDemo.ts          # the live date picker's status line
│   ├── externalLinks.ts           # rel values for links that leave the site
│   ├── llmsTxt.spec.ts
│   ├── llmsTxt.ts                 # /llms.txt as Markdown, built from the project collection
│   ├── resumeDrawers.spec.ts
│   ├── resumeDrawers.ts           # wraps each role's "Team and results" section in the resume in a closed drawer
│   ├── site.ts                    # owner, profiles, skills, status labels: shared by the <head>, JSON-LD and llms.txt
│   ├── socialCard.spec.ts
│   ├── socialCard.ts              # the social card as data: tagline, alt text, colors, the solid as SVG
│   ├── stackLinks.spec.ts
│   ├── stackLinks.ts              # official site for each stack name, linked from project pages
│   ├── structuredData.spec.ts
│   ├── structuredData.ts          # schema.org JSON-LD for the home page (Person) and project pages (SoftwareSourceCode)
│   ├── technicalDetails.spec.ts
│   ├── technicalDetails.ts        # splits a project's "Technical details" section off into a collapsed <details>
│   └── themeInit.ts               # the pre-paint theme script, shared with the CSP config
├── pages/
│   ├── index.astro                # home: hero + project index
│   ├── llms.txt.ts                # /llms.txt for AI assistants
│   ├── og.png.ts                  # the social card, rendered with sharp at build time
│   ├── projects/
│   │   └── [id].astro             # one page per project
│   ├── resume.astro               # /resume/: heading block + resume.md
│   └── sitemap.xml.ts             # hand-rolled sitemap
├── scripts/
│   ├── geometry.spec.ts
│   ├── geometry.ts                # the icosahedron, quaternions and camera, shared by the hero and the social card
│   ├── motion.spec.ts
│   ├── motion.ts                  # the wireframe's motion rules, free of WebGL and the DOM
│   └── wireframe.ts               # WebGL 2 setup, render loop, input
├── styles/
│   └── global.css                 # color tokens, base type, shared classes
├── vendor/                        # built code from Clark's other repos; never edited here
│   └── cycle-timer/               # copied by `pnpm vendor` in the cycle-timer repo
│       ├── SOURCE.md              # the commit it was built from
│       ├── TR2N-License.txt       # the font's license (SIL Open Font License), kept with it
│       ├── TR2N-Readme.txt        # the font's readme, which the license also requires
│       ├── cycle-timer.js         # the <cycle-timer> web component, one ES module
│       └── tr2n-subset.woff2      # TR2N trimmed to the timer's digits and title
├── content.config.ts              # the projects collection schema
├── projectStructure.spec.ts       # keeps this tree honest
└── workflowPins.spec.ts           # every Action in .github/workflows/ is pinned to a commit SHA
```

## Outside src

| Path | Job |
| --- | --- |
| `astro.config.mjs` | Site URL, self-hosted font, inlined CSS, CSP directives |
| `scripts/checkCsp.mjs` | Post-build gate: runs `src/lib/cspAudit.ts` over every page in `dist/` |
| `public/` | Copied as-is: `favicon.svg`, `robots.txt`, `CNAME` (custom domain). The social card is built, see [performance-seo.md](performance-seo.md#how-the-default-card-is-built) |
| `.github/workflows/deploy.yml` | Builds and deploys to GitHub Pages on push to `main` |
| `.github/dependabot.yml` | Weekly update PRs for npm packages and GitHub Actions |
| `docs/` | These docs |

## Testing

`pnpm test` runs every spec. `pnpm build` runs them first, so a red test stops a deploy.

- **Test the logic, not the GPU.** Rules that can break silently live in modules with no WebGL or DOM (`motion.ts`), and those get specs. The WebGL calls and event wiring are checked by hand in a browser.
- **The CSP check runs after the build** (`scripts/checkCsp.mjs`), because it reads the built `dist/`. Its rules live in `src/lib/cspAudit.ts` and have specs, so a regex that stops matching can't quietly pass every page. See [security.md](security.md#the-csp-check).
- **This doc is a gate** (`src/projectStructure.spec.ts`): every file in `src/` must appear in the tree above, and every file in the tree must exist. Adding, moving or deleting a file turns `pnpm test` red until the tree matches. It checks names only, so keep the descriptions honest by hand.
- **Workflow actions must be pinned** (`src/workflowPins.spec.ts`): every `uses:` in `.github/workflows/` needs a full commit SHA and an exact `# vX.Y.Z` comment, or `pnpm test` goes red. It tests its own pattern against good and bad lines, and fails if it finds no actions at all, so a broken pattern can't pass silently. See [security.md](security.md#everything-else-we-checked).

## Navigation

- **[Index](INDEX.md)** - Overview and documentation map
- **[Site Shell](site-shell.md)** - The layout: theme, header, footer, learning menu, accessibility
- **[Wireframe](wireframe.md)** - The hero icosahedron: math, rendering, motion and input
- **[Content](content.md)** - Projects as Markdown, screenshots, alt text, adding a project
- **[Performance and SEO](performance-seo.md)** - Fonts, images, CSS, metadata, sitemap, deploy
- **[Security](security.md)** - CSP, referrer policy, external links, the CSP check
