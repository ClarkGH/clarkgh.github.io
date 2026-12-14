// Official sites for the names in a project's `stack`, linked from the project pages.
// Keys match the frontmatter exactly; stackLinks.spec.ts fails if a stack name has no entry.

export const STACK_LINKS: Readonly<Record<string, string>> = {
  'Floating UI': 'https://floating-ui.com/',
  'MongoDB Vector Search': 'https://www.mongodb.com/products/platform/atlas-vector-search',
  'Next.js': 'https://nextjs.org/',
  'Node.js': 'https://nodejs.org/',
  'OpenAI API': 'https://developers.openai.com/api/docs',
  'Spring Boot': 'https://spring.io/projects/spring-boot/',
  'Tailwind CSS': 'https://tailwindcss.com/',
  'Vue 3': 'https://vuejs.org/',
  'Web Audio': 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API',
  'Web Components': 'https://developer.mozilla.org/en-US/docs/Web/API/Web_components',
  'WebGL 2.0': 'https://www.khronos.org/webgl/',
  Actix: 'https://actix.rs/',
  axe: 'https://github.com/dequelabs/axe-core',
  Docker: 'https://www.docker.com/',
  Express: 'https://expressjs.com/',
  FFmpeg: 'https://ffmpeg.org/',
  Java: 'https://dev.java/',
  Lit: 'https://lit.dev/',
  MCP: 'https://modelcontextprotocol.io/',
  Nuxt: 'https://nuxt.com/',
  Pinia: 'https://pinia.vuejs.org/',
  Playwright: 'https://playwright.dev/',
  PostgreSQL: 'https://www.postgresql.org/',
  React: 'https://react.dev/',
  Rust: 'https://rust-lang.org/',
  TypeScript: 'https://www.typescriptlang.org/',
  Vite: 'https://vite.dev/',
  Vitest: 'https://vitest.dev/',
  zod: 'https://zod.dev/',
};

/** The official URL for a stack name. Throws, failing the build, when a project names one not in the map. */
export function stackLink(name: string): string {
  const url = Object.hasOwn(STACK_LINKS, name) ? STACK_LINKS[name] : undefined;
  if (!url) throw new Error(`No official link for stack item "${name}": add it to src/lib/stackLinks.ts.`);
  return url;
}
