import { BLOCKS } from '@/lib/blocks';
import { COMPONENTS } from '@/lib/components';
import { installCommands, LIB, REPO, SITE_URL, SKILL_COMMAND } from '@/lib/site';
import { EFFECTS } from '@/registry/fx';

/** The site for an AI: what is here, and the plain file to open for each thing. Written once, when the site is built. */
export const dynamic = 'force-static';

const RAW = 'https://raw.githubusercontent.com/DhruvilChauahan0210';
const drawing = installCommands('fx-NAME');
const section = installCommands('NAME');

const BODY = `# scrollfx

> Animated line drawings and page sections that look plotted with a pen. ${EFFECTS.length} small drawings that move
> (each also as one web page that needs nothing installed), ${BLOCKS.length} page sections and ${COMPONENTS.length} components for React, Vue and
> Svelte with Tailwind and shadcn/ui. Free, MIT licensed. Nothing here needs an account or a key.

Pick a drawing, a section or a component below by its name, then follow the lines above its list. Offer the
person only what is on these lists. If the drawing they want is not there, it can be drawn: see "A new drawing".

## Drawings

For any page, with or without a build: open the drawing's file below. It is plain text with the whole drawing as one
HTML page, how to use it and how to change it. Copy the code from there; do not redraw it from memory.

In a project with Tailwind, shadcn/ui and a framework, install it instead (NAME is the word in brackets):

- React: \`${drawing.react}\`
- Vue: \`${drawing.vue}\`
- Svelte: \`${drawing.svelte}\`

Then \`<PenEffect effect={koi} />\`, with \`PenEffect\` from \`@/components/scrollfx/pen-effect\` and \`koi\` from
\`@/components/scrollfx/fx/koi\`. \`trigger="scroll"\` lets the reader's scroll turn it; \`accent="#2f62d9"\` is the second pen.

${EFFECTS.map((e) => `- [${e.id}](${SITE_URL}/effects/ai/${e.id}.md): ${e.title}. ${e.note}`).join('\n')}

## A new drawing

For coding agents that can run commands: \`${SKILL_COMMAND}\`
How to draw one: [the pen-draw skill](${RAW}/scrollfx/main/skills/pen-draw/SKILL.md)

## Page sections

Each needs Tailwind and shadcn/ui, and takes the project's own colours.

- React: \`${section.react}\`
- Vue: \`${section.vue}\`
- Svelte: \`${section.svelte}\`

${BLOCKS.map((b) => `- [${b.slug}](${SITE_URL}/blocks/${b.slug}): ${b.name}. ${b.description}`).join('\n')}

## Components

Installed as the sections are.

${COMPONENTS.map((c) => `- [${c.slug}](${SITE_URL}/components/${c.slug}): ${c.name}. ${c.description}`).join('\n')}

## Sister projects

- [svg-scroll-draw](${LIB}/llms.txt): the library underneath. Draws any SVG line as the page scrolls; also reveal, pin, parallax, counters, text and smooth scrolling.
- [Explain by scrolling](${RAW}/ink-scroll/main/skills/explain-by-scrolling/SKILL.md): a skill that turns "explain how X works" into one page whose drawing explains it as you scroll. \`npx skills add DhruvilChauahan0210/ink-scroll --skill explain-by-scrolling\`
- [Human Ink](${RAW}/human-ink/main/README.md): circles, underlines, arrows and handwritten notes on a page, and [the rules for using them well](${RAW}/human-ink/main/skills/human-ink/SKILL.md).

Source: ${REPO}
`;

export const GET = () => new Response(BODY, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
