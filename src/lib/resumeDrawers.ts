// Each "#### Team and results" section in resume.md becomes a closed drawer under its role.
// See docs/content.md#the-resume.

export const DRAWER_LABEL = 'Team and results';

// Astro slugs repeated headings as team-and-results, team-and-results-1, …
const HEADING = /<h4[^>]*\bid="team-and-results(?:-\d+)?"[^>]*>[\s\S]*?<\/h4>/g;
const NEXT_HEADING = /<h[1-4][\s>]/;

/** Wraps each drawer heading and everything up to the next heading (h1–h4) in a closed <details>. */
export function wrapDrawers(html: string): string {
  let out = '';
  let rest = html;
  for (;;) {
    HEADING.lastIndex = 0;
    const match = HEADING.exec(rest);
    if (!match) return out + rest;
    const after = rest.slice(match.index + match[0].length);
    const end = after.search(NEXT_HEADING);
    const body = end === -1 ? after : after.slice(0, end);
    out += `${rest.slice(0, match.index)}<details class="disclosure drawer"><summary>${DRAWER_LABEL}</summary>${body}</details>`;
    rest = end === -1 ? '' : after.slice(end);
  }
}
