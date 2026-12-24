/** Where the site and its registry live. Cloudflare Pages serves it. registry.json, the README and scripts/ name the same address. */
export const SITE_URL = 'https://scrollfx.pages.dev';
export const REPO = 'https://github.com/DhruvilChauahan0210/scrollfx';
export const LIB = 'https://svg-scroll-draw.pages.dev';
export const installCommand = (slug: string) => `npx shadcn@latest add ${SITE_URL}/r/${slug}.json`;
export const vueInstallCommand = (slug: string) => `npx shadcn-vue@latest add ${SITE_URL}/r/vue/${slug}.json`;
export const svelteInstallCommand = (slug: string) => `npx shadcn-svelte@latest add ${SITE_URL}/r/svelte/${slug}.json`;

/** The skill that draws new effects (skills/pen-draw). */
export const SKILL_COMMAND = `npx skills add ${REPO.replace('https://github.com/', '')} --skill pen-draw`;

/** The install line for a block or component in each framework's CLI. */
export const installCommands = (slug: string) => ({ react: installCommand(slug), vue: vueInstallCommand(slug), svelte: svelteInstallCommand(slug) });
