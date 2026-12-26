import { BLOCKS } from '@/lib/blocks';
import { COMPONENTS } from '@/lib/components';
import { ABOUT, firstSentence } from '@/lib/effects-about';
import { BY_NAME, installCommands, LIB, REPO, SITE_URL, SKILL_COMMAND } from '@/lib/site';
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

${EFFECTS.map((e) => `- [${e.id}](${SITE_URL}/effects/ai/${e.id}.md): ${firstSentence(ABOUT[e.id].shows)}`).join('\n')}

To show one to the person first, send them to its page: ${SITE_URL}/effects/NAME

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

## By name, and through MCP

Any project that uses the shadcn or shadcn-vue CLI can take everything here by name. Add this to its \`components.json\`:

React:

\`\`\`json
${BY_NAME.react.registries}
\`\`\`

Vue:

\`\`\`json
${BY_NAME.vue.registries}
\`\`\`

Then \`${BY_NAME.react.add('NAME')}\` (Vue: \`${BY_NAME.vue.add('NAME')}\`). A drawing's name has \`fx-\` in front, as
in \`@scrollfx/fx-koi\`. The React CLI can write the entry itself:
\`npx shadcn@latest registry add "@scrollfx=${SITE_URL}/r/{name}.json"\`

With that entry in place, the CLI's MCP server searches and installs from here too: \`${BY_NAME.react.mcp}\`
(Vue: \`${BY_NAME.vue.mcp}\`), or run \`npx shadcn@latest mcp\` as a stdio server. Each item has a plain
description, categories, and a line on how to use it. (shadcn-vue 2.9.0's server prints \`[object Promise]\` as
the add command: use the Vue line above with the name it found.)

shadcn-svelte has neither names nor an MCP server: use the full addresses above.

The lists, as JSON: [React](${SITE_URL}/r/registry.json), [Vue](${SITE_URL}/r/vue/registry.json), [Svelte](${SITE_URL}/r/svelte/registry.json).

## Sister projects

- [svg-scroll-draw](${LIB}/llms.txt): the library underneath. Draws any SVG line as the page scrolls; also reveal, pin, parallax, counters, text and smooth scrolling.
- [Explain by scrolling](${RAW}/ink-scroll/main/skills/explain-by-scrolling/SKILL.md): a skill that turns "explain how X works" into one page whose drawing explains it as you scroll. \`npx skills add DhruvilChauahan0210/ink-scroll --skill explain-by-scrolling\`
- [Human Ink](${RAW}/human-ink/main/README.md): circles, underlines, arrows and handwritten notes on a page, and [the rules for using them well](${RAW}/human-ink/main/skills/human-ink/SKILL.md).

Source: ${REPO}
`;

export const GET = () => new Response(BODY, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
