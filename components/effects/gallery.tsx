'use client';

import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AskAi, CopyForAi } from '@/components/effects/copy-for-ai';
import { Code, Command, Install, PenPicker, PENS, Player, wide } from '@/components/effects/parts';
import type { Effect } from '@/lib/pen';
import { SKILL_COMMAND } from '@/lib/site';
import { EFFECTS } from '@/registry/fx';
import { PenEffect } from '@/registry/ui/pen-effect';

const FAMILIES = [...new Set(EFFECTS.map((e) => e.family))];

export function Gallery({ lines }: { lines: Record<string, number> }) {
  const [accent, setAccent] = useState<string>(PENS[0][1]);
  const [open, setOpen] = useState<number | null>(null);
  const [family, setFamily] = useState<string | null>(null);

  // The address names the open drawing, so one can be sent to somebody.
  useEffect(() => {
    const read = () => { const i = EFFECTS.findIndex((e) => `#${e.id}` === location.hash); setOpen(i < 0 ? null : i); };
    read();
    addEventListener('hashchange', read);
    return () => removeEventListener('hashchange', read);
  }, []);
  const go = useCallback((i: number | null) => {
    history.replaceState(null, '', i === null ? location.pathname : `#${EFFECTS[i].id}`);
    setOpen(i);
  }, []);
  const openHere = (ev: MouseEvent, i: number) => {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    go(i);
  };

  return (
    <main className="mx-auto max-w-[1560px] px-6 pt-12 sm:px-10 sm:pt-20">
      <div className="grid items-end gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <h1 className="font-serif text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.95] tracking-[-0.035em] text-balance">
          Nothing here but <em style={{ color: accent }} className="transition-colors">lines.</em>
        </h1>
        <div>
          <p className="max-w-[44ch] text-[15px] leading-relaxed text-muted-foreground">
            {EFFECTS.length} drawings that move. Each one is a small file of code, not a video: it stays sharp at any size, has no background, and takes your page’s own colours.
          </p>
          <PenPicker accent={accent} setAccent={setAccent} className="mt-6" />
        </div>
      </div>

      <nav aria-label="Groups" className="mt-10 flex flex-wrap gap-x-6 gap-y-1 sm:mt-14">
        {[null, ...FAMILIES].map((f) => (
          <button key={f ?? 'all'} type="button" aria-pressed={family === f} onClick={() => setFamily(f)} className="h-10 text-[15px] text-muted-foreground decoration-1 underline-offset-8 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:text-foreground aria-pressed:underline">
            {f ?? 'All'} <span className="tabular-nums opacity-60">{f ? EFFECTS.filter((e) => e.family === f).length : EFFECTS.length}</span>
          </button>
        ))}
      </nav>

      {/* One sheet of paper, ruled into figures. */}
      <ol className="mt-4 grid grid-flow-dense gap-px overflow-hidden border border-border bg-card sm:grid-cols-2 lg:grid-cols-3">
        {EFFECTS.map((e, i) => (family === null || e.family === family) && (
          <li key={e.id} className={`group/card relative flex flex-col bg-card outline outline-1 outline-border ${wide(e) ? 'sm:col-span-2' : ''}`}>
            {/* A link to the drawing's own page, for a new tab, a search engine or no script; a plain click opens it here. */}
            <a href={`/effects/${e.id}`} onClick={(ev) => openHere(ev, i)} aria-label={`Open ${e.title}`} className="group flex flex-1 flex-col p-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:p-7">
              <span className="flex flex-1 items-center justify-center">
                <PenEffect effect={e} accent={accent} label="" className={wide(e) ? '' : 'max-w-[34rem]'} />
              </span>
              <span className="mt-5 grid gap-1 pr-32">
                <span className="font-serif text-xl tracking-[-0.01em]">{e.title}</span>
                <span className="text-[13px] leading-snug text-muted-foreground">{e.note}</span>
              </span>
            </a>
            <CopyForAi id={e.id} title={e.title} accent={accent} className="absolute bottom-5 right-5 sm:bottom-6 sm:right-6 lg:opacity-0 lg:focus-visible:opacity-100 lg:group-hover/card:opacity-100" />
          </li>
        ))}
        {family === null && (
          <li className="relative flex flex-col bg-card p-5 sm:max-lg:col-span-2 outline outline-1 outline-border sm:p-7">
            <p className="my-auto font-serif text-3xl leading-[1.08] tracking-[-0.02em] text-balance xl:text-4xl">Nobody here drew the bicycle. We asked for it.</p>
            <p className="mt-5 font-mono text-[13px] leading-relaxed">/pen-draw a bicycle riding along a road, wide</p>
            <a href="#ask" onClick={(ev) => { ev.preventDefault(); document.getElementById('ask')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }} className="mt-3 w-fit text-[13px] text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">Ask for yours</a>
          </li>
        )}
      </ol>

      <ByScroll accent={accent} />
      <AskForOne />
      {open !== null && <Plate index={open} accent={accent} lines={lines[EFFECTS[open].id]} go={go} />}
    </main>
  );
}

/** The same drawings, turned by hand: the scroll is the crank. */
function ByScroll({ accent }: { accent: string }) {
  const gears = EFFECTS.find((e) => e.id === 'gears')!;
  return (
    <section className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-16 gap-y-8 pb-8 pt-24 sm:pb-12 sm:pt-32 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <PenEffect effect={{ ...gears, still: 0 }} trigger="scroll" accent={accent} />
      <div>
        <h2 className="font-serif text-4xl leading-[1.02] tracking-[-0.025em] text-balance sm:text-5xl">Or let the reader turn it.</h2>
        <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-muted-foreground">
          These gears have no clock. They turn as you scroll, and turn back when you do. Any drawing here can, with one word changed.
        </p>
        <pre className="mt-6 overflow-x-auto border bg-card p-4 font-mono text-[13px]">{'<PenEffect effect={gears} '}<mark className="bg-transparent" style={{ color: accent }}>{'trigger="scroll"'}</mark>{' />'}</pre>
      </div>
    </section>
  );
}

/** For the drawing that is not on the page. */
function AskForOne() {
  return (
    <section id="ask" className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-8 border-t py-20 sm:py-28 lg:grid-cols-[minmax(0,1fr)_37rem]">
      <h2 className="font-serif text-4xl leading-[1.02] tracking-[-0.025em] text-balance sm:text-6xl">Want one that isn’t here? Ask for it.</h2>
      <div>
        <p className="max-w-[52ch] text-[15px] leading-relaxed text-muted-foreground">
          This teaches Claude, or another coding agent, to draw with the same pen. It draws, looks at the picture, fixes it, and checks that the loop joins.
        </p>
        <div className="mt-6"><Command text={SKILL_COMMAND} label="Install the skill" /></div>
        <p className="mt-6 text-[15px] text-muted-foreground">Then say what you want:</p>
        <p className="mt-2 font-mono text-[13px]">/pen-draw a sewing machine, stitching</p>
      </div>
    </section>
  );
}

function Plate({ index, accent, lines, go }: { index: number; accent: string; lines: number; go: (i: number | null) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const e: Effect = EFFECTS[index];
  const step = useCallback((by: number) => go((index + by + EFFECTS.length) % EFFECTS.length), [index, go]);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = ''; };
  }, []);

  const round = 'inline-flex size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring';
  return (
    <dialog
      ref={ref}
      aria-label={e.title}
      onClose={() => go(null)}
      onClick={(ev) => ev.target === ev.currentTarget && ref.current?.close()}
      onKeyDown={(ev) => { if ((ev.target as HTMLElement).tagName === 'INPUT') return; if (ev.key === 'ArrowRight') step(1); if (ev.key === 'ArrowLeft') step(-1); }}
      className="m-auto h-[min(46rem,94dvh)] w-[min(84rem,96vw)] max-w-none overflow-hidden border bg-card p-0 text-foreground backdrop:bg-black/55"
    >
      <div className="grid h-full grid-cols-[minmax(0,1fr)] max-lg:content-start max-lg:overflow-y-auto lg:grid-cols-[minmax(0,1fr)_30rem]">
        <Player key={e.id} effect={e} accent={accent} className="p-5 sm:p-8 lg:min-h-0" />
        <div className="flex min-h-0 min-w-0 flex-col border-t max-lg:h-[42rem] lg:border-l lg:border-t-0">
          <div className="flex items-center gap-1 p-3 pl-6">
            <h2 className="mr-auto font-serif text-2xl tracking-[-0.015em]">{e.title}</h2>
            <button type="button" aria-label="Previous drawing" onClick={() => step(-1)} className={round}><ChevronLeft className="size-5" /></button>
            <button type="button" aria-label="Next drawing" onClick={() => step(1)} className={round}><ChevronRight className="size-5" /></button>
            <button type="button" aria-label="Close" onClick={() => ref.current?.close()} className={round}><X className="size-5" /></button>
          </div>
          <p className="px-6 text-[15px] leading-relaxed text-muted-foreground">{e.note} <a href={`/effects/${e.id}`} className="whitespace-nowrap text-foreground underline decoration-1 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">Its own page</a></p>
          <AskAi key={`ask-${e.id}`} id={e.id} accent={accent} />
          <div className="p-6 pt-4"><Install id={e.id} /></div>
          <Code id={e.id} lines={lines} className="min-h-0 flex-1" />
        </div>
      </div>
    </dialog>
  );
}
