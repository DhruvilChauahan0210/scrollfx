/**
 * The words each registry item carries besides its title and description:
 * `categories`, which directories and agents filter by, and `docs`, the line
 * the CLI prints once the files are written. Both are worked out from what
 * registry.json and the files already say, so there is nothing to keep in step.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://scrollfx-ui.vercel.app';
const pascal = (name) => name.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase());

/** What part of a page each section is, in the words other shadcn registries use. */
const PART = {
  'hero-flow-field': 'hero', 'logos-plotted': 'logo-cloud', 'hatch-highlight': 'text', 'plotted-chart': 'charts', 'feature-plates': 'features',
  'bento-plotted': 'bento', 'steps-route': 'how-it-works', 'stats-plotted': 'stats', 'changelog-plotted': 'changelog', 'pricing-plotted': 'pricing',
  'testimonials-plotted': 'testimonials', 'team-plotted': 'team', 'faq-plotted': 'faq', 'newsletter-plotted': 'newsletter', 'cta-harmonograph': 'cta',
  'features-annotated': 'features', 'navbar-morph': 'navbar', 'footer-plotted': 'footer',
};

export function categoriesOf(item, family) {
  if (item.type === 'registry:lib') return undefined; // installed with what needs it, never picked
  if (item.name.startsWith('fx-')) return ['effects', 'animation', 'line-art', family.toLowerCase()];
  if (item.name === 'pen-effect') return ['effects', 'animation', 'line-art'];
  if (item.type === 'registry:block') {
    if (!PART[item.name]) throw new Error(`${item.name}: say what part of a page it is, in scripts/describe.mjs`);
    // The navbar's icons morph when pressed; everything else is drawn by the scroll or on arrival.
    return ['landing-page', PART[item.name], 'animated-svg', ...(PART[item.name] === 'navbar' ? [] : ['scroll-animation'])];
  }
  return [/^chart-|^sparkline$/.test(item.name) ? 'charts' : 'ink', 'animated-svg', 'scroll-animation'];
}

/** How the item is used once installed, in the framework's own imports, and the page that shows it. */
export function docsOf(item, framework, root) {
  if (item.type === 'registry:lib') return undefined;
  const at = framework === 'svelte' ? '$lib/components/scrollfx' : '@/components/scrollfx';
  const player = framework === 'react' ? `import { PenEffect } from '${at}/pen-effect'` : `import PenEffect from '${at}/PenEffect.${framework}'`;
  if (item.name.startsWith('fx-')) {
    const id = item.name.slice('fx-'.length);
    return `${player}; import { ${id} } from '${at}/fx/${id}'; then <PenEffect ${framework === 'vue' ? `:effect="${id}"` : `effect={${id}}`} />. Add trigger="scroll" to let the scroll turn it. ${SITE}/effects/${id}`;
  }
  if (item.name === 'pen-effect') return `The player for the pen drawings, fx-koi and the rest. All of them: ${SITE}/effects`;
  const name = pascal(item.name), kind = item.type === 'registry:block' ? 'blocks' : 'components';
  const see = `${kind === 'blocks' ? 'Preview and code' : 'Props and examples'}: ${SITE}/${kind}/${item.name}`;
  if (framework !== 'react') return `import ${name} from '${at}/${name}.${framework}'. ${see}`;
  const file = item.files[0];
  if (!new RegExp(`export function ${name}\\b`).test(readFileSync(join(root, file.path), 'utf8'))) throw new Error(`${file.path} does not export ${name}`);
  // A section has no target, so the CLI puts it straight in components/.
  return `import { ${name} } from '@/${(file.target ?? `components/${item.name}.tsx`).replace(/\.tsx$/, '')}'. ${see}`;
}
