import type { Framework } from '@/lib/frameworks';
import registry from '@/registry.json';

/** Every block on the site, read from registry.json: one list for the CLI and the site. */
export interface Block {
  slug: string;
  name: string;
  description: string;
  /** What the reader does to see it move. */
  motion: string;
  /** Taller blocks get a taller preview. */
  tall?: boolean;
}

export const BLOCKS: Block[] = registry.items.filter((i) => i.type === 'registry:block').map((item) => {
  const i = item as typeof item & { meta: { motion: string; tall?: boolean } };
  return {
  slug: i.name,
  name: i.title,
  description: i.description,
  motion: i.meta.motion,
  tall: i.meta.tall,
};
});

/** Where the CLI puts a section, and the lines that use it: the same imports as the item's own docs (scripts/describe.mjs). */
export function sectionUsage(slug: string, fw: Framework) {
  const name = slug.replace(/(^|-)([a-z])/g, (_, __, c: string) => c.toUpperCase());
  const tag = `<${name} />`;
  if (fw === 'react') return { file: `components/${slug}.tsx`, code: `import { ${name} } from '@/components/${slug}';\n\n${tag}` };
  const path = `components/scrollfx/${name}.${fw}`;
  return { file: fw === 'svelte' ? `src/lib/${path}` : path, code: `import ${name} from '${fw === 'svelte' ? '$lib' : '@'}/${path}';\n\n${tag}` };
}

export const getBlock = (slug: string) => BLOCKS.find((b) => b.slug === slug);
