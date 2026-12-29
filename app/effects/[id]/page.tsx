import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Header, Footer } from '@/components/site/header';
import { DrawingPage } from '@/components/effects/drawing-page';
import { ABOUT, firstSentence } from '@/lib/effects-about';
import { MORE } from '@/lib/effects-more';
import { EFFECTS } from '@/registry/fx';

export const dynamicParams = false;
export const generateStaticParams = () => EFFECTS.map((e) => ({ id: e.id }));

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const about = ABOUT[id], more = MORE[id];
  // Drawn by scripts/effect-images.mjs.
  const images = [{ url: `/og/${id}.png`, width: 1200, height: 630, alt: `${about?.name}, a line drawing in white and red on dark paper` }];
  return about ? {
    title: more?.title ?? `${about.name}, animated line drawing`,
    description: more?.description ?? `${firstSentence(about.shows)} It loops, or turns with the scroll. For React, Vue and Svelte with shadcn/ui, or any web page. Free, MIT licence.`,
    openGraph: { type: 'website', siteName: 'scrollfx', images },
    twitter: { card: 'summary_large_image', images },
  } : {};
}

/** One drawing on its own page: the address to send, and the one a search finds. */
export default async function EffectPage({ params }: Props) {
  const { id } = await params;
  if (!ABOUT[id]) notFound();
  const lines = readFileSync(join(process.cwd(), 'registry/fx', `${id}.ts`), 'utf8').trim().split('\n').length;
  const more = MORE[id];
  return (
    <>
      <Header wide />
      {more && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: more.questions.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
            }).replace(/</g, '\\u003c'),
          }}
        />
      )}
      <DrawingPage id={id} about={ABOUT[id]} more={more} names={Object.fromEntries(ABOUT[id].near.map((n) => [n, ABOUT[n].name]))} lines={lines} />
      <Footer />
    </>
  );
}
