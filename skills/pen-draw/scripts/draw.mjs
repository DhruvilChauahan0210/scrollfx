#!/usr/bin/env node
// Look at a pen drawing. Needs Node 22.13 or later and a Chrome, Edge, Brave or Chromium that is already installed.
//
//   node draw.mjs drawing.ts [--at 0.2,0.55] [--zoom 180,120,4] [--accent "#2f62d9"] [--out pen-draw-out]
//
// Writes <id>.png (eight moments of the loop), <id>-close.png (the moments given with --at, large, on paper and on
// black; --zoom x,y,times goes closer to one spot) and <id>.html (it playing, one file, opens anywhere), and says whether the loop joins.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import * as mod from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './chrome.mjs';
import { faults, measure } from './measure.mjs';

class Oops extends Error {}
const here = dirname(fileURLToPath(import.meta.url));

/** TypeScript to JavaScript, by Node itself. */
const USAGE = 'node draw.mjs drawing.ts [--at 0.2,0.55] [--zoom x,y,times] [--accent "#2f62d9"] [--out pen-draw-out]';

const js = (path) => {
  if (!mod.stripTypeScriptTypes) throw new Oops(`This needs Node 22.13 or later; this is ${process.version}.`);
  const say = process.emitWarning;
  process.emitWarning = () => {};
  try {
    return mod.stripTypeScriptTypes(readFileSync(path, 'utf8'));
  } catch (e) {
    throw new Oops(`${path}: ${e.message}`);
  } finally {
    process.emitWarning = say;
  }
};

/** The pen and the drawing as one script that leaves `drawAt` and `effect` behind. */
function script(path) {
  const pen = js(join(here, 'pen.ts'));
  const names = [...pen.matchAll(/^export (?:const|function|class) (\w+)/gm)].map((m) => m[1]);
  const code = js(path);
  const ids = [...code.matchAll(/^export const (\w+)/gm)].map((m) => m[1]);
  if (!ids.length) throw new Oops(`${path} has no "export const name: Effect = { ... }".`);
  const own = code
    .replace(/^import\s*\{([^}]*)\}\s*from\s*['"][^'"]*\bpen(?:\.[jt]s)?['"];?/gm, (_, list) => `const {${list.replace(/\s+as\s+/g, ': ')}} = pen;`)
    .replace(/^export /gm, '');
  if (/^import /m.test(own)) throw new Oops(`${path} may import only from the pen.`);
  const before = `const pen = (() => {\n${pen.replace(/^export /gm, '')}\nreturn { ${names.join(', ')} };\n})();\nconst effect = (() => {\n`;
  // Where the drawing starts, so that an error can name its own line.
  return { above: before.split('\n').length, code: `${before}${own}\nreturn [${ids}].find((e) => typeof e?.draw === 'function') ?? {};\n})();\nconst { drawAt } = pen;` };
}

const page = (code, e, accent) => `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${e.title}</title>
<style>
  :root { color-scheme: light dark; --paper: #f7f5ef; --ink: #1a1914 }
  @media (prefers-color-scheme: dark) { :root { --paper: #141412; --ink: #f0ede3 } }
  body { margin: 0; min-height: 100dvh; display: grid; place-items: center; background: var(--paper); color: var(--ink) }
  canvas { width: min(92vw, ${Math.round((e.size[0] / e.size[1]) * 86)}vh); aspect-ratio: ${e.size.join(' / ')} }
</style>
<canvas role="img" aria-label="${e.title}"></canvas>
<script type="module">
${code}
const canvas = document.querySelector('canvas'), start = performance.now();
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const show = (now) => {
  drawAt(canvas, effect, still ? effect.still : (effect.still + (now - start) / 1000 / effect.seconds) % 1, { accent: ${JSON.stringify(accent)} });
  if (!still) requestAnimationFrame(show);
};
requestAnimationFrame(show);
if (still) addEventListener('resize', show);
</script>
</html>
`;

async function main(argv) {
  const o = { out: 'pen-draw-out', accent: '#e0482a', at: '', zoom: '' }, rest = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--help' || argv[i] === '-h') return console.log(USAGE), 0;
    if (!argv[i].startsWith('--')) rest.push(argv[i]);
    else if (!(argv[i].slice(2) in o)) throw new Oops(`Unknown option ${argv[i]}.\n${USAGE}`);
    else if (argv[i + 1] == null) throw new Oops(`${argv[i]} needs a value.`);
    else o[argv[i].slice(2)] = argv[++i];
  }
  const [path] = rest;
  if (!path) throw new Oops(`Which drawing?\n${USAGE}`);
  if (!existsSync(path)) throw new Oops(`There is no ${path}.`);
  if (!/^#[\da-f]{3,8}$/i.test(o.accent)) throw new Oops('--accent takes a colour like #2f62d9.');
  const at = o.at ? o.at.split(',').map(Number) : [];
  if (at.some((t) => !(t >= 0 && t < 1))) throw new Oops('--at takes moments from 0 up to 1, with commas.');
  const zoom = o.zoom ? o.zoom.split(',').map(Number) : null;
  if (zoom && !(zoom.length === 3 && zoom.every(Number.isFinite) && zoom[2] > 0)) throw new Oops('--zoom takes x,y,times: the spot in the drawing, and how much closer.');

  const { code, above } = script(path);
  const chrome = await launch();
  try {
    const tab = await chrome.page();
    const inside = (body) =>
      tab.run(`(() => {\n${code}\n${body}\n})()`).catch((e) => {
        // The drawing starts after the pen and the two lines round it: count from there.
        const lines = e.message.split('\n'), at = Number(lines.find((l) => /<anonymous>:\d+/.test(l))?.match(/<anonymous>:(\d+)/)[1]) - above;
        throw new Oops(`${path}${at > 0 ? `, line ${at}` : ''}: ${lines[0]}`);
      });
    await tab.size(1600, 900);
    const e = await inside('return { ...effect, draw: typeof effect.draw };');
    for (const [k, good] of [['id', /^[a-z][a-z0-9-]*$/.test(e.id)], ['title', !!e.title], ['seconds', e.seconds > 0], ['size', e.size?.length === 2], ['still', e.still >= 0 && e.still < 1], ['draw', e.draw === 'function']]) if (!good) throw new Oops(`${path}: "${k}" is missing or wrong.`);
    const m = await inside(`return (${measure})(drawAt, effect);`);

    // Canvases in rows, each with its moment under it.
    const sheet = async (moments, width, looks, columns, file, near) => {
      const h = Math.round((width * e.size[1]) / e.size[0]) + 24;
      await inside(`
        document.body.replaceChildren(); document.body.style.cssText = 'margin:0;display:grid;align-content:start;grid-template-columns:repeat(${columns},${width}px)';
        const near = ${JSON.stringify(near)}, [w, h] = effect.size;
        const seen = near ? { ...effect, draw: (p, t) => p.at(w / 2 - near[0] * near[2], h / 2 - near[1] * near[2], () => effect.draw(p, t), near[2]) } : effect;
        for (const t of ${JSON.stringify(moments)}) for (const [paper, ink] of ${JSON.stringify(looks)}) {
          const box = document.createElement('div'), canvas = document.createElement('canvas');
          box.style.cssText = 'height:${h}px;font:13px system-ui;box-shadow:inset 0 0 0 .5px #8886;background:' + paper + ';color:' + ink;
          canvas.style.cssText = 'display:block;width:${width}px;height:${h - 24}px';
          box.append(canvas, '\\u2002t = ' + +t.toFixed(3)); document.body.append(box);
          drawAt(canvas, seen, t, { accent: ${JSON.stringify(o.accent)} });
        }`);
      const rows = Math.ceil((moments.length * looks.length) / columns);
      writeFileSync(file, await tab.shot({ width: width * columns, height: h * rows }));
    };
    mkdirSync(o.out, { recursive: true });
    const PAPER = ['#f7f5ef', '#1a1914'], BLACK = ['#141412', '#f0ede3'], wide = e.size[0] / e.size[1] > 1.7;
    const base = join(o.out, e.id), eight = Array.from({ length: 8 }, (_, i) => i / 8);
    await sheet(eight, wide ? 640 : 400, [PAPER], wide ? 2 : 4, `${base}.png`);
    const close = `${base}-close${zoom ? `-${zoom.join('-')}` : ''}.png`;
    if (zoom && !at.length) at.push(e.still);
    if (at.length) await sheet(at, 800, [PAPER, BLACK], 2, close, zoom);
    writeFileSync(`${base}.html`, page(code, e, o.accent));

    const bad = faults(m);
    console.log(`${e.title}: ${e.seconds} s, ${m.strokes} strokes and ${m.ms.toFixed(1)} ms a frame at 1200 px wide`);
    console.log(`  the loop: ${m.usual} pixels change in a usual frame, ${m.most} at most (t = ${m.when.toFixed(2)}); ${m.jump} jump where it joins`);
    const edges = Object.entries(m.edge).map(([side, t]) => `${side} from t = ${t.toFixed(2)}`);
    if (edges.length) console.log(`  it reaches the edge (${edges.join(', ')}): right for ground, sea or sky that runs on, wrong for a thing cut off`);
    for (const f of bad) console.log(`  ✗ ${f}`);
    console.log(`  look at ${base}.png${at.length ? ` and ${close}` : ''}; ${base}.html plays it`);
    return bad.length ? 1 : 0;
  } finally {
    await chrome.close();
  }
}

main(process.argv.slice(2)).then((status) => (process.exitCode = status), (e) => {
  console.error(e instanceof Oops ? e.message : e.stack);
  process.exitCode = 1;
});
