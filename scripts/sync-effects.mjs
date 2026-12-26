#!/usr/bin/env node
/**
 * The effects' install list, written from the drawings themselves: every
 * drawing in registry/fx/index.ts becomes the item fx-<id> in registry.json,
 * titled and described by its own file. It also copies the pen and four
 * drawings into the pen-draw skill, which has to work outside this project.
 *
 * Run by `npm run registry`. A drawing is added by writing registry/fx/<id>.ts
 * and naming it in index.ts; nothing else is edited by hand.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SITE = 'https://scrollfx-ui.vercel.app';

const { outputFiles } = await build({ entryPoints: [join(ROOT, 'registry/fx/index.ts')], bundle: true, format: 'esm', write: false, alias: { '@/lib/pen': join(ROOT, 'lib/pen.ts') } });
const { EFFECTS } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`);

const seen = new Set();
for (const e of EFFECTS) {
  if (seen.has(e.id) || !/^[a-z][a-z0-9-]*$/.test(e.id) || !existsSync(join(ROOT, `registry/fx/${e.id}.ts`))) throw new Error(`${e.id}: an id is used once, in lower case, and is the name of its file`);
  seen.add(e.id);
  // The pen is all that is installed with it.
  const other = [...readFileSync(join(ROOT, `registry/fx/${e.id}.ts`), 'utf8').matchAll(/from '([^']+)'/g)].map((m) => m[1]).filter((from) => from !== '@/lib/pen');
  if (other.length) throw new Error(`${e.id} imports ${other}: a drawing may import only from @/lib/pen`);
}

const path = join(ROOT, 'registry.json');
const registry = JSON.parse(readFileSync(path, 'utf8'));
registry.items = [
  ...registry.items.filter((i) => !i.name.startsWith('fx-')),
  ...EFFECTS.map((e) => ({
    name: `fx-${e.id}`,
    type: 'registry:component',
    title: e.title,
    description: `${e.note} A pen drawing that loops or turns with the scroll, for <PenEffect>.`,
    registryDependencies: [`${SITE}/r/pen-effect.json`],
    files: [{ path: `registry/fx/${e.id}.ts`, type: 'registry:component', target: `components/scrollfx/fx/${e.id}.ts` }],
  })),
];
writeFileSync(path, JSON.stringify(registry, null, 2) + '\n');

const skill = join(ROOT, 'skills/pen-draw');
mkdirSync(join(skill, 'examples'), { recursive: true });
copyFileSync(join(ROOT, 'lib/pen.ts'), join(skill, 'scripts/pen.ts'));
for (const id of ['candle', 'gears', 'jellyfish', 'bicycle']) copyFileSync(join(ROOT, `registry/fx/${id}.ts`), join(skill, `examples/${id}.ts`));
console.log(`✓ ${EFFECTS.length} drawings in registry.json; the pen and four examples copied to the skill`);
