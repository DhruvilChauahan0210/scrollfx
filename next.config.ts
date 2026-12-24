import type { NextConfig } from 'next';

// Cloudflare Pages takes plain files: STATIC_EXPORT=1 writes the whole site to
// out/. Without it the build is the usual one (Vercel, `next start`, the checks).
const config: NextConfig = {
  reactStrictMode: true,
  ...(process.env.STATIC_EXPORT === '1' ? { output: 'export' as const } : {}),
};

export default config;
