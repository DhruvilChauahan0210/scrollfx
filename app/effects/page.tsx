import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import { Header, Footer } from '@/components/site/header';
import { Gallery } from '@/components/effects/gallery';
import { EFFECTS } from '@/registry/fx';

export const metadata: Metadata = {
  title: `${EFFECTS.length} animated line drawings for React, Vue and Svelte`,
  description: 'Pen-drawn animations made of nothing but lines: a sea, two koi, rain on an umbrella, a gear train. Each is one small file of code that loops, or turns with the scroll. Added with the shadcn CLI, or copied for an AI chat.',
};

export default function EffectsPage() {
  // The code itself comes from code/[file], one drawing at a time.
  const lines = Object.fromEntries(EFFECTS.map((e) => [e.id, readFileSync(join(process.cwd(), 'registry/fx', `${e.id}.ts`), 'utf8').trim().split('\n').length]));
  return (
    <>
      <Header wide />
      <Gallery lines={lines} />
      <Footer />
    </>
  );
}
