#!/usr/bin/env node
/**
 * The pen-drawn effects, in a real browser:
 *
 *   - every drawing, all the way round its loop: it moves, it is never empty,
 *     the end is the start again, and it is not too heavy (the same
 *     measurements the pen-draw skill makes: skills/pen-draw/scripts/measure.mjs);
 *   - <PenEffect> in React, Vue and Svelte: it plays, holds, rests off screen,
 *     turns with the scroll, takes a new drawing, and keeps still for reduced motion.
 *
 *   ONLY=koi node scripts/check-effects.mjs      one drawing, and the players
 *   DRAWINGS=1 node scripts/check-effects.mjs    the drawings only
 */
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { faults, measure } from '../skills/pen-draw/scripts/measure.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const require = createRequire(import.meta.url);
const { readFileSync } = require('node:fs');
let failed = 0;
const ok = (what, good, more = '') => { if (!good) failed++; console.log(`${good ? '✓' : '✗'} ${what}${more ? `: ${more}` : ''}`); };

const compilers = {
  name: 'compilers',
  setup(b) {
    b.onResolve({ filter: /^(@|\$lib)\// }, (a) => {
      const rel = a.path.replace(/^@\//, '').replace(/^\$lib\//, 'lib/');
      return { path: join(ROOT, /\.\w+$/.test(rel) ? rel : `${rel}.ts`) };
    });
    b.onLoad({ filter: /\.vue$/ }, (a) => {
      const { parse, compileScript } = require('@vue/compiler-sfc');
      const { descriptor } = parse(readFileSync(a.path, 'utf8'), { filename: a.path });
      return { contents: compileScript(descriptor, { id: 'v', inlineTemplate: true, fs: { fileExists: () => false, readFile: () => undefined } }).content, loader: 'ts', resolveDir: dirname(a.path) };
    });
    b.onLoad({ filter: /\.svelte$/ }, (a) => ({ contents: require('svelte/compiler').compile(readFileSync(a.path, 'utf8'), { filename: a.path, generate: 'client' }).js.code, loader: 'js', resolveDir: dirname(a.path) }));
  },
};
const bundle = async (contents) =>
  (await build({
    stdin: { contents, resolveDir: ROOT, loader: 'tsx' }, bundle: true, write: false, format: 'iife', jsx: 'automatic', plugins: [compilers], conditions: ['browser'],
    define: { 'process.env.NODE_ENV': '"production"', __VUE_OPTIONS_API__: 'true', __VUE_PROD_DEVTOOLS__: 'false', __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false' },
  })).outputFiles[0].text;

/** Each framework puts the same five on a page: playing, held, unnamed, turned by the scroll, and one that window.swap() changes to a candle. */
const SHARED = `import { koi } from '@/registry/fx/koi'; import { gears } from '@/registry/fx/gears'; import { candle } from '@/registry/fx/candle';
  const list = [{ effect: koi }, { effect: koi, at: 0.5 }, { effect: koi, label: '' }, { effect: gears, trigger: 'scroll' }];
  const root = document.getElementById('app');`;
const PLAYERS = {
  react: `import { createRoot } from 'react-dom/client'; import { useState } from 'react'; import { PenEffect } from '@/registry/ui/pen-effect.tsx'; ${SHARED}
    const App = () => { const [e, set] = useState(koi); window.swap = () => set(candle); return <>{list.map((p, i) => <div key={i}><PenEffect {...p} /></div>)}<div><PenEffect effect={e} at={0.1} /></div></>; };
    createRoot(root).render(<App />);`,
  vue: `import { createApp, h, shallowRef } from 'vue'; import PenEffect from '@/registry/vue/pen-effect.vue'; ${SHARED}
    const e = shallowRef(koi); window.swap = () => { e.value = candle; };
    createApp({ render: () => [...list.map((p) => h('div', h(PenEffect, p))), h('div', h(PenEffect, { effect: e.value, at: 0.1 }))] }).mount(root);`,
  svelte: `import { mount } from 'svelte'; import PenEffect from '@/registry/svelte/pen-effect.svelte'; ${SHARED}
    const box = () => root.appendChild(document.createElement('div'));
    for (const props of list) mount(PenEffect, { target: box(), props });
    // A prop that changes, without a .svelte file of its own: a getter over a store that Svelte reads.
    import { createSubscriber } from 'svelte/reactivity';
    let e = koi, tell; const sub = createSubscriber((update) => { tell = update; return () => {}; });
    window.swap = () => { e = candle; tell(); };
    mount(PenEffect, { target: box(), props: { get effect() { sub(); return e; }, at: 0.1 } });`,
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });

async function drawings(part, parts, script) {
  const page = await browser.newPage();
  await page.setContent('<body>');
  await page.addScriptTag({ content: script });
  const ids = (await page.evaluate(() => window.fx.EFFECTS.map((e) => e.id))).filter((id, i) => i % parts === part && (!process.env.ONLY || id === process.env.ONLY));
  for (const id of ids) {
    const m = await page.evaluate(`(${measure})(window.fx.drawAt, window.fx.EFFECTS.find((e) => e.id === '${id}'))`);
    const bad = faults(m);
    ok(id, !bad.length, bad.join('; ') || `joins (${m.jump}), ${m.strokes} strokes, ${m.ms.toFixed(1)} ms`);
  }
  await page.close();
}

async function player(name, code) {
  const script = await bundle(code);
  const load = async (reducedMotion) => {
    const context = await browser.newContext({ viewport: { width: 900, height: 700 }, reducedMotion });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && !/willReadFrequently/.test(m.text()) && errors.push(m.text()));
    // (The pixels are read back here, not by the player: Chrome's advice on that is not ours to take.) The fourth is far below the first three.
    await page.setContent('<style>#app>div{width:280px;display:inline-block}#app>div:nth-child(4){display:block;margin-top:1600px}</style><div id="app"></div>');
    await page.addScriptTag({ content: script });
    await page.waitForTimeout(500);
    if ((await page.locator('canvas').count()) !== 5) throw new Error(`${name} did not mount: ${errors.join(' | ')}`);
    const look = (i) => page.evaluate((n) => { const c = document.querySelectorAll('canvas')[n]; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let ink = 0, sum = 0; for (let k = 3; k < d.length; k += 4) if (d[k]) { ink++; sum = (sum * 31 + k * d[k]) % 1e9; } return { ink, sum }; }, i);
    const moves = async (i) => { const a = await look(i); await page.waitForTimeout(350); const b = await look(i); return a.ink > 100 && b.ink > 100 ? a.sum !== b.sum : null; };
    return { context, page, errors, look, moves };
  };
  const { context, page, errors, look, moves } = await load('no-preference');
  ok(`${name} plays`, (await moves(0)) === true);
  ok(`${name} holds a moment`, (await moves(1)) === false);
  const names = await page.evaluate(() => [...document.querySelectorAll('canvas')].slice(0, 3).map((c) => [c.getAttribute('role'), c.getAttribute('aria-label'), c.getAttribute('aria-hidden')].join()));
  ok(`${name} is named, or hidden`, names[0] === 'img,Koi,' && names[2] === ',,true', names.join(' | '));
  const before = (await look(3)).sum;
  await page.evaluate(() => document.querySelectorAll('canvas')[3].scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(300);
  ok(`${name} turns with the scroll, and only then`, (await look(3)).sum !== before && (await moves(3)) === false);
  ok(`${name} rests off screen`, (await moves(0)) === false);
  const old = (await look(4)).sum;
  await page.evaluate(() => window.swap());
  await page.waitForTimeout(200);
  ok(`${name} takes a new drawing`, (await look(4)).sum !== old);
  ok(`${name} is clean`, !errors.length, errors.join(' | ').slice(0, 400));
  await context.close();
  const calm = await load('reduce');
  ok(`${name} keeps still for reduced motion`, (await calm.moves(0)) === false);
  await calm.context.close();
}

try {
  const all = await bundle(`import { EFFECTS } from '@/registry/fx/index'; import { drawAt } from '@/lib/pen'; window.fx = { EFFECTS, drawAt };`);
  // The players first, on their own: they are timed.
  if (!process.env.DRAWINGS) for (const [name, code] of Object.entries(PLAYERS)) await player(name, code);
  await Promise.all([0, 1, 2].map((i) => drawings(i, 3, all)));
} finally {
  await browser.close();
}
console.log(failed ? `\n✗ ${failed} failed` : '\n✓ all effects');
process.exit(failed ? 1 : 0);
