import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DRAWER_LABEL, wrapDrawers } from './resumeDrawers';

const drawer = (body: string) => `<details class="disclosure drawer"><summary>${DRAWER_LABEL}</summary>${body}</details>`;

describe('wrapDrawers', () => {
  it('leaves HTML without a drawer heading unchanged', () => {
    const html = '<h3 id="keap">Keap</h3><ul><li>x</li></ul>';
    expect(wrapDrawers(html)).toBe(html);
  });

  it('wraps the section up to the next role heading, and drops the h4', () => {
    const html =
      '<h3 id="a">A</h3><ul><li>a</li></ul><h4 id="team-and-results">Team and results</h4><ul><li>t</li></ul><h3 id="b">B</h3>';
    expect(wrapDrawers(html)).toBe(`<h3 id="a">A</h3><ul><li>a</li></ul>${drawer('<ul><li>t</li></ul>')}<h3 id="b">B</h3>`);
  });

  it('wraps every role, with the suffixed ids Astro gives repeated headings', () => {
    const html =
      '<h4 id="team-and-results">Team and results</h4><p>1</p><h3 id="b">B</h3><h4 id="team-and-results-1">Team and results</h4><p>2</p><h2 id="edu">Education</h2>';
    expect(wrapDrawers(html)).toBe(`${drawer('<p>1</p>')}<h3 id="b">B</h3>${drawer('<p>2</p>')}<h2 id="edu">Education</h2>`);
  });

  it('runs to the end when the drawer is the last section', () => {
    expect(wrapDrawers('<h4 id="team-and-results">Team and results</h4><p>end</p>')).toBe(drawer('<p>end</p>'));
  });

  it('ignores other h4s and ids that only start the same way', () => {
    const html = '<h4 id="team-and-results-later">Later</h4><p>x</p><h4 id="skills">Skills</h4>';
    expect(wrapDrawers(html)).toBe(html);
  });
});

// The résumé's own drawers: one per role at most, and short, so they stay low-noise (tech-debt #30's limits).
describe('resume.md drawers', () => {
  const md = readFileSync('src/content/resume.md', 'utf8');
  const sections = md.split(/^### /m).slice(1).map((s) => s.split(/^## /m)[0]);

  it.each(sections.map((s) => [s.split('\n')[0], s] as const))('%s has at most one drawer of 4 lines or fewer', (_, section) => {
    const drawers = section.split(/^#### /m).slice(1);
    expect(drawers.length).toBeLessThanOrEqual(1);
    for (const d of drawers) {
      expect(d.split('\n')[0]).toBe(DRAWER_LABEL);
      expect(d.split('\n').filter((l) => l.startsWith('- ')).length).toBeLessThanOrEqual(4);
    }
  });
});
