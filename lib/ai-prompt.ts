import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { ASK, NO_WISH } from '@/lib/ai-ask';
import type { Effect } from '@/lib/pen';
import { installCommands, REPO, SITE_URL } from '@/lib/site';

/**
 * A drawing as a message for an AI chat: the whole thing as one web page, how to
 * use it and how to change it. It needs no internet, no files and no tools at
 * the other end, so it works wherever text can be pasted.
 */

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');
const js = (code: string, removeComments: boolean) =>
  ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments } }).outputText
    .replace(/^import .*\n/gm, '')
    .replace(/^export /gm, '')
    .replace(/^( {4})+/gm, (s) => ' '.repeat(s.length / 4)) // a chat counts every space
    .trim();

/**
 * It carries its own size: a canvas with no width takes the one drawAt gives
 * it, and grows at every frame on a dense screen. And its own name: the page
 * it lands in may have a canvas already.
 */
const canvasTag = (e: Effect) =>
  `<canvas data-drawing="${e.id}" role="img" aria-label="${e.title}" style="display: block; width: 100%; height: auto; aspect-ratio: ${e.size.join(' / ')}"></canvas>`;

let pen: string | undefined;

function page(e: Effect) {
  pen ??= js(read('lib/pen.ts'), true);
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e.title}</title>
<style>
:root { color-scheme: light dark; --paper: #f7f5ef; --ink: #1a1914; }
@media (prefers-color-scheme: dark) { :root { --paper: #141412; --ink: #f0ede3; } }
body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: var(--paper); color: var(--ink); }
main { width: min(92vw, ${Math.round((e.size[0] / e.size[1]) * 86)}vh); }
</style>
<main>
${canvasTag(e)}
</main>
<script type="module">
// ----- the pen: leave this part as it is -----
${pen}

// ----- the drawing -----
${js(read(`registry/fx/${e.id}.ts`), false)}

// ----- playing it -----
const canvas = document.querySelector('[data-drawing="${e.id}"]');
const accent = '#e0482a'; // the second pen
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const start = performance.now();
const show = (now) => {
 drawAt(canvas, ${e.id}, still ? ${e.id}.still : (${e.id}.still + Math.max(0, now - start) / 1000 / ${e.id}.seconds) % 1, { accent });
 if (!still) requestAnimationFrame(show);
};
requestAnimationFrame(show);
if (still) addEventListener('resize', show);
</script>
</html>`;
}

export function aiPrompt(e: Effect) {
  const install = installCommands(`fx-${e.id}`);
  return `I have a small animated drawing called "${e.title}", made of nothing but pen lines. ${e.note} It comes from scrollfx (${SITE_URL}/effects/${e.id}) and is free to use under the MIT licence.

${ASK}${NO_WISH}

## Using it

- The page at the end is complete. It needs no library, no download and no build. If you can show a web page here, show that one.
- In a project with Tailwind, shadcn/ui and React, Vue or Svelte, do not copy the code. Install it, then write \`<PenEffect effect={${e.id}} />\` (in Vue, \`<PenEffect :effect="${e.id}" />\`):
  - React: \`${install.react}\`
  - Vue: \`${install.vue}\`
  - Svelte: \`${install.svelte}\`
- In a page that already exists, copy two things only: the \`<canvas>\`, as it is, to where the drawing belongs, and the \`<script>\` to the end of the body. The drawing is as wide as the box the canvas is in, so set the size on that box.
  - Keep the canvas's \`data-drawing\`: the script finds it by that, and the page may have other canvases. Keep its \`display: block; width: 100%; height: auto\` and \`aspect-ratio\` too: without a width of its own it grows without end on a high-density screen.
  - Do not copy the \`<style>\`. Its rules for \`:root\`, \`body\` and \`main\` are for the complete page below and would change the page you are adding to.
- The drawing has no background. Its first pen takes the text colour of the page (\`color\` on the canvas), so it suits light and dark. Its second pen is \`accent\`.

## Changing it

- \`draw(p, t)\` draws one moment, back to front. \`t\` goes from 0 to 1 and starts again. The sheet is ${e.size.join(' by ')}, with y running down.
- \`p.line(points, { pen, w, closed, solid })\` is a line: \`pen: 1\` is the second pen, \`w\` the width, \`solid\` hides what is behind it. \`p.lines\` draws many at once, \`p.hatch(shape, { gap, angle })\` shades, \`p.dot(x, y, r)\` is a dot, \`p.at(x, y, fn, size, turn)\` moves what \`fn\` draws.
- \`oval\`, \`curve\`, \`along\` and \`move\` make points. Angles are in radians, except in \`hatch\`.
- So that the loop joins, everything must be at t = 1 where it was at t = 0: whole turns, whole numbers of waves. Use \`random(seed)\`, never \`Math.random()\`.
- Only lines: no fills, gradients or shadows. Change what I ask for and leave the rest as it is.

## The whole page

\`\`\`html
${page(e)}
\`\`\`

The code is MIT licensed: ${REPO}
`;
}
