#!/usr/bin/env node
/**
 * The picture each drawing's page shares, public/og/<id>.png: the drawing at
 * its `still` moment on the site's dark paper, over its name. 1200 × 630.
 *
 * The drawing's own code draws it, in Chromium, as large as fits; it is saved
 * in 16 colours, which is all that two pens on one paper need. Each file
 * carries a hash of what it was made from, so a picture whose drawing, name,
 * pen and this script are unchanged is left alone. The name is set in the
 * site's Fraunces, fetched from Google Fonts as the site's build does.
 *
 *   npm run effects:images               what has changed
 *   ONLY=koi npm run effects:images      one drawing
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateSync } from 'node:zlib';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, 'public/og');
const [W, H] = [1200, 630];
const [PAPER, INK, ACCENT, QUIET] = ['#151513', '#ece8df', '#e0482a', '#8d887e']; // .dark in app/globals.css, and the first pen

/** 16 colours: the paper, then each pen from faint to full, which is what the edge of a line is made of. */
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const steps = (hex, n) => Array.from({ length: n }, (_, i) => rgb(PAPER).map((v, c) => Math.round(v + ((rgb(hex)[c] - v) * (i + 1)) / n)));
const PALETTE = [rgb(PAPER), ...steps(INK, 9), ...steps(ACCENT, 6)];

const bundle = async (contents, format) => (await build({ stdin: { contents, resolveDir: ROOT }, bundle: true, write: false, format, alias: { '@/lib/pen': join(ROOT, 'lib/pen.ts') } })).outputFiles[0].text;
const { EFFECTS, ABOUT } = await import(`data:text/javascript;base64,${Buffer.from(await bundle("export * from './registry/fx/index.ts'; export * from './lib/effects-about.ts';", 'esm')).toString('base64')}`);

const read = (path) => readFileSync(join(ROOT, path), 'utf8').replaceAll('\r\n', '\n');
const shared = read('lib/pen.ts') + read('scripts/effect-images.mjs');
const todo = EFFECTS.filter((e) => !process.env.ONLY || e.id === process.env.ONLY)
  .map((e) => ({ id: e.id, name: ABOUT[e.id].name, path: join(OUT, `${e.id}.png`), made: createHash('sha256').update(shared + read(`registry/fx/${e.id}.ts`) + ABOUT[e.id].name).digest('hex').slice(0, 16) }))
  .filter((e) => !existsSync(e.path) || !readFileSync(e.path).includes(`made-from\0${e.made}`));

const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]), out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
};
/** A PNG of 4 bits a pixel. `rows` has each row's pixels packed two to a byte, after a 0 for "no filter". */
const png = (rows, made) => {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(W);
  head.writeUInt32BE(H, 4);
  head.set([4, 3], 8);
  return Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), chunk('IHDR', head), chunk('PLTE', Buffer.from(PALETTE.flat())), chunk('tEXt', Buffer.from(`made-from\0${made}`)), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
};

/** Runs in the page: the picture as packed rows, in base64. */
function picture({ id, name, W, H, PALETTE, PAPER, INK, ACCENT, QUIET }) {
  const e = window.fx.EFFECTS.find((x) => x.id === id);
  const [left, top, wide, tall] = [64, 44, W - 128, H - 158];
  const drawn = (k) => {
    const canvas = document.body.appendChild(document.createElement('canvas'));
    canvas.style.cssText = `position:absolute;left:0;top:0;width:${e.size[0] * k}px;height:${e.size[1] * k}px`;
    window.fx.drawAt(canvas, e, e.still, { ink: INK, accent: ACCENT });
    canvas.remove();
    return canvas;
  };
  // Where the ink is, so that a drawing with empty paper round it is not small.
  const inkOf = (canvas) => {
    const { width, height } = canvas, d = canvas.getContext('2d').getImageData(0, 0, width, height).data;
    let [x0, y0, x1, y1] = [width, height, 0, 0];
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (d[(y * width + x) * 4 + 3] > 8) [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x + 1), Math.max(y1, y + 1)];
    return [x0, y0, x1 - x0, y1 - y0];
  };
  const [, , iw, ih] = inkOf(drawn(1));
  if (iw <= 0 || ih <= 0) throw new Error(`${id} draws nothing at its still moment`);
  const big = drawn(Math.min(wide / iw, tall / ih)), [x, y, w, h] = inkOf(big);

  const sheet = Object.assign(document.createElement('canvas'), { width: W, height: H }), c = sheet.getContext('2d');
  c.fillStyle = PAPER;
  c.fillRect(0, 0, W, H);
  c.drawImage(big, x, y, w, h, Math.round(left + (wide - w) / 2), Math.round(top + (tall - h) / 2), w, h);
  c.font = '400 34px Fraunces';
  c.fillStyle = INK;
  c.fillText(name, left, H - 44);
  c.fillStyle = QUIET;
  c.fillText('scrollfx', left + c.measureText(name).width + 22, H - 44);

  const d = c.getImageData(0, 0, W, H).data, row = W / 2 + 1, out = new Uint8Array(row * H), known = new Map();
  const nearest = (r, g, b) => {
    const key = (r << 16) | (g << 8) | b;
    if (!known.has(key)) known.set(key, PALETTE.map((p, i) => [(p[0] - r) ** 2 + (p[1] - g) ** 2 + (p[2] - b) ** 2, i]).sort((m, n) => m[0] - n[0])[0][1]);
    return known.get(key);
  };
  for (let i = 0; i < W * H; i++) out[Math.floor(i / W) * row + 1 + ((i % W) >> 1)] |= nearest(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) << (i % 2 ? 0 : 4);
  let s = '';
  for (let i = 0; i < out.length; i += 8192) s += String.fromCharCode(...out.subarray(i, i + 8192));
  return btoa(s);
}

if (todo.length) {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  try {
    const page = await browser.newPage();
    await page.setContent('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400"><body>');
    if (!(await page.evaluate(() => document.fonts.load('400 34px Fraunces').then((f) => f.length)))) throw new Error('Fraunces did not load from Google Fonts');
    await page.addScriptTag({ content: await bundle("import { EFFECTS } from './registry/fx/index.ts'; import { drawAt } from './lib/pen.ts'; window.fx = { EFFECTS, drawAt };", 'iife') });
    for (const { id, name, path, made } of todo) {
      const file = png(Buffer.from(await page.evaluate(picture, { id, name, W, H, PALETTE, PAPER, INK, ACCENT, QUIET }), 'base64'), made);
      writeFileSync(path, file);
      console.log(`✓ og/${id}.png  ${(file.length / 1000).toFixed(0)} kB`);
    }
  } finally {
    await browser.close();
  }
}
console.log(`${todo.length} drawn, the rest unchanged`);
