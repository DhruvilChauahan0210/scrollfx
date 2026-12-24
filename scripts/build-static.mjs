#!/usr/bin/env node
/** The site as plain files in out/, for Cloudflare Pages (next.config.ts reads STATIC_EXPORT). */
import { spawnSync } from 'node:child_process';

const { status } = spawnSync(process.execPath, ['node_modules/next/dist/bin/next', 'build'], {
  stdio: 'inherit',
  env: { ...process.env, STATIC_EXPORT: '1' },
});
process.exit(status ?? 1);
