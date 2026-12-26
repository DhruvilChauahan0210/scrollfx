#!/usr/bin/env node
/**
 * The effects' install list, written from the drawings themselves: every
 * drawing in registry/fx/index.ts becomes the item fx-<id> in registry.json,
 * titled by its own file and described by lib/effects-about.ts. Every item,
 * drawing or not, gets its categories and usage line (describe.mjs). It also
 * copies the pen and four drawings into the pen-draw skill, which has to work
 * outside this project.
 *
 * Run by `npm run registry`. A drawing is added by writing registry/fx/<id>.ts,
 * naming it in index.ts, saying what it is in lib/effects-about.ts and running
 * `npm run effects:images`; nothing else is edited by hand.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { categoriesOf, docsOf } from './describe.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SITE = 'https://scrollfx-ui.vercel.app';

const { outputFiles } = await build({ stdin: { contents: "export * from './registry/fx/index.ts'; export * from './lib/effects-about.ts';", resolveDir: ROOT }, bundle: true, format: 'esm', write: false, alias: { '@/lib/pen': join(ROOT, 'lib/pen.ts') } });
const { EFFECTS, ABOUT, firstSentence } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`);

const seen = new Set();
for (const e of EFFECTS) {
  if (seen.has(e.id) || !/^[a-z][a-z0-9-]*$/.test(e.id) || !existsSync(join(ROOT, `registry/fx/${e.id}.ts`))) throw new Error(`${e.id}: an id is used once, in lower case, and is the name of its file`);
  seen.add(e.id);
  // The pen is all that is installed with it.
  const other = [...readFileSync(join(ROOT, `registry/fx/${e.id}.ts`), 'utf8').matchAll(/from '([^']+)'/g)].map((m) => m[1]).filter((from) => from !== '@/lib/pen');
  if (other.length) throw new Error(`${e.id} imports ${other}: a drawing may import only from @/lib/pen`);
}
for (const e of EFFECTS) {
  const about = ABOUT[e.id];
  if (!about) throw new Error(`${e.id} has no entry in lib/effects-about.ts: say what it shows and where it fits, for its page`);
  if (!existsSync(join(ROOT, `public/og/${e.id}.png`))) throw new Error(`${e.id} has no picture for its page to share: run npm run effects:images`);
  for (const id of about.near) if (id === e.id || !seen.has(id)) throw new Error(`${e.id}: "${id}" is not another drawing (near, in lib/effects-about.ts)`);
}
for (const id of Object.keys(ABOUT)) if (!seen.has(id)) throw new Error(`lib/effects-about.ts describes ${id}, which is not a drawing`);

const path = join(ROOT, 'registry.json');
const registry = JSON.parse(readFileSync(path, 'utf8'));
registry.items = [
  ...registry.items.filter((i) => !i.name.startsWith('fx-')),
  ...EFFECTS.map((e) => ({
    name: `fx-${e.id}`,
    type: 'registry:component',
    title: e.title,
    description: `${firstSentence(ABOUT[e.id].shows)} An animated line drawing that loops, or turns with the scroll.`,
    registryDependencies: [`${SITE}/r/pen-effect.json`],
    files: [{ path: `registry/fx/${e.id}.ts`, type: 'registry:component', target: `components/scrollfx/fx/${e.id}.ts` }],
  })),
].map((item) => ({ ...item, categories: categoriesOf(item, EFFECTS.find((e) => `fx-${e.id}` === item.name)?.family), docs: docsOf(item, 'react', ROOT) }));
writeFileSync(path, JSON.stringify(registry, null, 2) + '\n');

const skill = join(ROOT, 'skills/pen-draw');
mkdirSync(join(skill, 'examples'), { recursive: true });
copyFileSync(join(ROOT, 'lib/pen.ts'), join(skill, 'scripts/pen.ts'));
for (const id of ['candle', 'gears', 'jellyfish', 'bicycle']) copyFileSync(join(ROOT, `registry/fx/${id}.ts`), join(skill, `examples/${id}.ts`));
console.log(`✓ ${EFFECTS.length} drawings in registry.json; the pen and four examples copied to the skill`);
