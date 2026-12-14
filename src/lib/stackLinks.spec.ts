import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { STACK_LINKS, stackLink } from './stackLinks';

const dir = 'src/content/projects';
const stackNames = readdirSync(dir).flatMap((file) => {
  const line = readFileSync(`${dir}/${file}`, 'utf8').match(/^stack: \[(.*)\]$/m);
  if (!line) throw new Error(`${file}: expected a one-line "stack: [...]" in the frontmatter`);
  return line[1].split(',').map((s) => s.trim());
});

describe('STACK_LINKS', () => {
  it.each([...new Set(stackNames)])('%s has an official link', (name) => {
    expect(STACK_LINKS).toHaveProperty([name]);
  });

  it('has no entries that no project uses', () => {
    expect(Object.keys(STACK_LINKS).filter((name) => !stackNames.includes(name))).toEqual([]);
  });

  it.each(Object.entries(STACK_LINKS))('%s links over https', (_, url) => {
    expect(new URL(url).protocol).toBe('https:');
  });
});

describe('stackLink', () => {
  it('returns the URL for a known name', () => {
    expect(stackLink('TypeScript')).toBe('https://www.typescriptlang.org/');
  });

  it('throws for an unknown name, including inherited keys like "constructor"', () => {
    expect(() => stackLink('Svelte')).toThrow(/Svelte/);
    expect(() => stackLink('constructor')).toThrow();
  });
});
