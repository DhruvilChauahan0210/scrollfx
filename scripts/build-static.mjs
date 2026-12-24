#!/usr/bin/env node
/**
 * The site as plain files in out/, for Cloudflare Pages (next.config.ts reads
 * STATIC_EXPORT).
 *
 * On Windows, Next.js writes the files it prefetches links from into folders,
 * __next.components/__PAGE__.txt, where the browser asks for
 * __next.components.__PAGE__.txt. They are moved to the names it asks for; on
 * other systems there is nothing to move.
 */
import { spawnSync } from 'node:child_process';
import { readdirSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const { status } = spawnSync(process.execPath, ['node_modules/next/dist/bin/next', 'build'], {
  stdio: 'inherit',
  env: { ...process.env, STATIC_EXPORT: '1' },
});
if (status !== 0) process.exit(status ?? 1);

/** Every file under `dir`, moved up to `parent` with its folders in its name. */
function flatten(dir, parent, prefix) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) flatten(path, parent, `${prefix}.${entry.name}`);
    else renameSync(path, join(parent, `${prefix}.${entry.name}`));
  }
}
(function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const path = join(dir, entry.name);
    if (entry.name.startsWith('__next.')) {
      flatten(path, dir, entry.name);
      rmSync(path, { recursive: true });
    } else walk(path);
  }
})('out');
