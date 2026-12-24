import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import { Header, Footer } from '@/components/site/header';
import { Gallery } from '@/components/effects/gallery';
import { highlight } from '@/lib/highlight';
import { EFFECTS } from '@/registry/fx';

export const metadata: Metadata = {
  title: 'Effects',
  description: 'Pen-drawn animations made of nothing but lines: a sea, two koi, rain on an umbrella, a gear train. Each is one small file of code that loops, or turns with the scroll.',
};

export default async function EffectsPage() {
  const code = Object.fromEntries(
    await Promise.all(
      EFFECTS.map(async (e) => {
        const text = readFileSync(join(process.cwd(), 'registry/fx', `${e.id}.ts`), 'utf8');
        return [e.id, { text, html: await highlight(text), lines: text.trim().split('\n').length }] as const;
      }),
    ),
  );
  return (
    <>
      <Header wide />
      <Gallery code={code} />
      <Footer />
    </>
  );
}
