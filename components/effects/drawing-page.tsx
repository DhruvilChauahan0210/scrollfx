'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { AskAi } from '@/components/effects/copy-for-ai';
import { useFramework } from '@/components/office/framework';
import { Code, Install, PenPicker, PENS, Player } from '@/components/effects/parts';
import { HowItWorks } from '@/components/effects/how-it-works';
import { PaperPicker, PAPERS, SaveIt, type Paper } from '@/components/effects/save-it';
import type { About } from '@/lib/effects-about';
import type { More } from '@/lib/effects-more';
import type { Effect } from '@/lib/pen';
import { EFFECTS } from '@/registry/fx';
import { PenEffect } from '@/registry/ui/pen-effect';

const link = 'outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring';
/** “Newton’s cradle” as the name of a file. */
const slug = (name: string) => name.normalize('NFD').replace(/[\u0300-\u036f’]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
const withCode = (text: string) => text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? <code key={i} className="font-mono text-[0.88em]">{part}</code> : part));

/** A drawing on its own page: what it is, the drawing itself, how to have it, its code, how the real thing works if there is more to say, and three that go with it. */
export function DrawingPage({ id, about, more, names, lines }: { id: string; about: About; more?: More; /** The names of the drawings near it. */ names: Record<string, string>; lines: number }) {
  const [accent, setAccent] = useState<string>(PENS[0][1]);
  const [paper, setPaper] = useState<Paper>(PAPERS[0]);
  const now = useRef(0), sheet = useRef<HTMLDivElement>(null);
  const fw = useFramework();
  const i = EFFECTS.findIndex((e) => e.id === id);
  const e: Effect = EFFECTS[i];
  const beside = (by: number) => EFFECTS[(i + by + EFFECTS.length) % EFFECTS.length];
  const ratio = e.size[0] / e.size[1];

  return (
    <main className="mx-auto max-w-[1560px] px-6 pt-8 sm:px-10 sm:pt-12">
      <nav aria-label="Drawings" className="flex items-baseline gap-x-6 gap-y-3 max-sm:flex-col text-[15px] text-muted-foreground">
        <Link href="/effects" className={`mr-auto ${link}`}>All {EFFECTS.length} drawings</Link>
        {/* The two stay on one line; on a phone it is a line of their own. */}
        <span className="flex justify-between gap-x-4 whitespace-nowrap max-sm:w-full sm:gap-x-6">
          <Link href={`/effects/${beside(-1).id}`} rel="prev" className={link}><span aria-hidden>← </span>{beside(-1).title}</Link>
          <Link href={`/effects/${beside(1).id}`} rel="next" className={link}>{beside(1).title}<span aria-hidden> →</span></Link>
        </span>
      </nav>
      <h1 className="mt-8 max-w-[20ch] font-serif text-[clamp(2.4rem,5.4vw,5rem)] leading-[0.98] tracking-[-0.03em] text-balance sm:mt-12">{about.name}</h1>

      <div ref={sheet} className="mt-8 border border-border bg-card sm:mt-12">
        <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_30rem]">
          <div className="flex min-w-0 flex-col p-5 sm:p-8">
            {/* As wide as leaves the whole drawing on the screen. */}
            <Player key={id} effect={e} accent={accent} label={about.name} max={`${Math.round(ratio * 62)}vh`} paper={paper} now={now} className="flex-1" />
            <PenPicker accent={accent} setAccent={setAccent} className="mt-2" />
            <PaperPicker paper={paper} setPaper={setPaper} className="mt-1" />
            <SaveIt effect={e} name={slug(about.name)} accent={accent} paper={paper} now={now} sheet={sheet} />
          </div>
          <div className="min-w-0 border-t border-border lg:border-l lg:border-t-0">
            <div className="grid gap-4 px-6 pt-6 text-[15px] leading-relaxed sm:pt-8">
              <p>{about.shows}</p>
              <p className="text-muted-foreground">{withCode(about.fits)}</p>
            </div>
            <AskAi id={id} accent={accent} />
            <div className="p-6 pt-4">
              <Install id={id} />
              <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
                One loop takes {e.seconds} seconds. With <code className="font-mono">trigger=&quot;scroll&quot;</code> the reader turns it instead. It keeps still for people who ask for less motion.
                {/* The shadcn-svelte CLI takes addresses only. */}
                {fw !== 'svelte' && <> It can also be <Link href="/components#by-name" className="text-foreground underline decoration-1 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">installed by name</Link>.</>}
              </p>
            </div>
          </div>
        </div>
        <Code id={id} lines={lines} className="h-[26rem]" />
      </div>

      {more && (
        <>
          <HowItWorks effect={e} more={more} accent={accent} />
          <section aria-labelledby="asked" className="grid gap-x-16 gap-y-8 pt-16 sm:pt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)]">
            <h2 id="asked" className="font-serif text-3xl leading-[1.05] tracking-[-0.02em] sm:text-4xl">Questions and answers</h2>
            <dl className="border-b">
              {more.questions.map(({ q, a }) => (
                <div key={q} className="border-t py-6 sm:py-7">
                  <dt className="font-serif text-xl tracking-[-0.01em] sm:text-2xl">{q}</dt>
                  <dd className="mt-3 max-w-[68ch] text-[16px] leading-relaxed text-muted-foreground">{a}</dd>
                </div>
              ))}
            </dl>
          </section>
        </>
      )}

      <section aria-labelledby="near" className="pt-16 sm:pt-24">
        <h2 id="near" className="font-serif text-3xl leading-[1.05] tracking-[-0.02em] sm:text-4xl">From the same pen</h2>
        <ul className="mt-6 grid gap-px border border-border bg-border sm:grid-cols-3">
          {about.near.map((n) => {
            const other = EFFECTS.find((x) => x.id === n)!;
            return (
              <li key={n} className="bg-card">
                <Link href={`/effects/${n}`} className="flex h-full flex-col p-5 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:p-7">
                  <span className="flex flex-1 items-center"><PenEffect effect={other} accent={accent} label="" /></span>
                  <span className="mt-5 font-serif text-xl tracking-[-0.01em]">{names[n]}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-[15px] text-muted-foreground">
          Not the one? <Link href="/effects" className="text-foreground underline decoration-1 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">See all {EFFECTS.length}</Link>, or{' '}
          <Link href="/effects#ask" className="text-foreground underline decoration-1 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">ask for one that is not here</Link>.
        </p>
      </section>
    </main>
  );
}
