/** Where the site and its registry live. Vercel serves it; Cloudflare Pages (scrollfx.pages.dev) is a backup copy that names this address too. registry.json, the README and scripts/ name the same address. */
export const SITE_URL = 'https://scrollfx-ui.vercel.app';
export const REPO = 'https://github.com/DhruvilChauahan0210/scrollfx';
export const LIB = 'https://svg-scroll-draw.vercel.app';
export const installCommand = (slug: string) => `npx shadcn@latest add ${SITE_URL}/r/${slug}.json`;
export const vueInstallCommand = (slug: string) => `npx shadcn-vue@latest add ${SITE_URL}/r/vue/${slug}.json`;
export const svelteInstallCommand = (slug: string) => `npx shadcn-svelte@latest add ${SITE_URL}/r/svelte/${slug}.json`;

/** The site's own places, for the header, the phone menu and the footer. */
export const NAV = [
  { label: 'Sections', href: '/#plates' },
  { label: 'Components', href: '/components' },
  { label: 'Effects', href: '/effects' },
  { label: 'Library', href: LIB },
];

/** Each framework's shadcn: what a new project runs once before the first install, and where that is explained. */
export const SHADCN = {
  react: { cli: 'shadcn', name: 'shadcn/ui', docs: 'https://ui.shadcn.com/docs/installation' },
  vue: { cli: 'shadcn-vue', name: 'shadcn-vue', docs: 'https://www.shadcn-vue.com/docs/installation' },
  svelte: { cli: 'shadcn-svelte', name: 'shadcn-svelte', docs: 'https://www.shadcn-svelte.com/docs/installation' },
};

/** The skill that draws new effects (skills/pen-draw). */
export const SKILL_COMMAND = `npx skills add ${REPO.replace('https://github.com/', '')} --skill pen-draw`;

/** The install line for a block or component in each framework's CLI. */
export const installCommands = (slug: string) => ({ react: installCommand(slug), vue: vueInstallCommand(slug), svelte: svelteInstallCommand(slug) });

/**
 * scrollfx by name, once a project's components.json says where it is, and
 * for an agent through the CLI's own MCP server. shadcn-svelte has neither
 * (1.8.2), so Svelte keeps to addresses. The name is quoted because PowerShell
 * drops a bare @scrollfx.
 */
const named = (cli: string, path: string) => ({
  registries: `"registries": {\n  "@scrollfx": "${SITE_URL}/r/${path}{name}.json"\n}`,
  add: (slug: string) => `npx ${cli}@latest add "@scrollfx/${slug}"`,
  mcp: `npx ${cli}@latest mcp init --client claude`,
});
export const BY_NAME = { react: named('shadcn', ''), vue: named('shadcn-vue', 'vue/') };
