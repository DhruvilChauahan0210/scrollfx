'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, X } from 'lucide-react';
import { AskAi, CopyForAi } from '@/components/effects/copy-for-ai';
import { setFramework, useFramework } from '@/components/office/framework';
import { FRAMEWORKS, FRAMEWORK_LABEL, type Framework } from '@/lib/frameworks';
import type { Effect } from '@/lib/pen';
import { installCommands, REPO, SKILL_COMMAND } from '@/lib/site';
import { EFFECTS } from '@/registry/fx';
import { PenEffect } from '@/registry/ui/pen-effect';

type Code = { id: string; text: string; html: string };

const PENS = [
  ['Vermilion', '#e0482a'],
  ['Cobalt', '#2f62d9'],
  ['Moss', '#5c8a3a'],
  ['Ochre', '#c98a12'],
  ['Plum', '#a2477e'],
] as const;

/** How a drawing is used once it is installed. */
const usage = (id: string): Record<Framework, string> => ({
  react: `import { PenEffect } from '@/components/scrollfx/pen-effect';\nimport { ${id} } from '@/components/scrollfx/fx/${id}';\n\n<PenEffect effect={${id}} />`,
  vue: `import PenEffect from '@/components/scrollfx/PenEffect.vue';\nimport { ${id} } from '@/components/scrollfx/fx/${id}';\n\n<PenEffect :effect="${id}" />`,
  svelte: `import PenEffect from '$lib/components/scrollfx/PenEffect.svelte';\nimport { ${id} } from '$lib/components/scrollfx/fx/${id}';\n\n<PenEffect effect={${id}} />`,
});

const FAMILIES = [...new Set(EFFECTS.map((e) => e.family))];
const wide = (e: Effect) => e.size[0] > 500;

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
          <fieldset className="mt-6 flex items-center gap-1">
            <legend className="sr-only">Colour of the second pen</legend>
            <span aria-hidden className="mr-3 text-[13px] text-muted-foreground">Second pen</span>
            {PENS.map(([name, hex]) => (
              <label key={hex} title={name} className="grid size-9 cursor-pointer place-items-center rounded-full has-[:checked]:ring-1 has-[:checked]:ring-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
                <input type="radio" name="pen" value={hex} checked={accent === hex} onChange={() => setAccent(hex)} className="sr-only" aria-label={name} />
                <span className="size-5 rounded-full" style={{ background: hex }} />
              </label>
            ))}
          </fieldset>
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
            <button type="button" onClick={() => go(i)} aria-label={`Open ${e.title}`} className="group flex flex-1 flex-col p-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:p-7">
              <span className="flex flex-1 items-center justify-center">
                <PenEffect effect={e} accent={accent} label="" className={wide(e) ? '' : 'max-w-[34rem]'} />
              </span>
              <span className="mt-5 grid gap-1 pr-32">
                <span className="font-serif text-xl tracking-[-0.01em]">{e.title}</span>
                <span className="text-[13px] leading-snug text-muted-foreground">{e.note}</span>
              </span>
            </button>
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

/** One line of a terminal, and a button that copies it. */
function Command({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center border bg-background">
      <code tabIndex={0} aria-label={label} className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap py-3 pl-4 font-mono text-[13px] outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">{text}</code>
      <button type="button" onClick={() => navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); })} className="inline-flex h-11 shrink-0 items-center gap-2 border-l px-4 text-[13px] outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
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
  const [code, setCode] = useState<Code | null>(null);
  const [failed, setFailed] = useState(false);
  const id = EFFECTS[index].id;
  useEffect(() => {
    const stop = new AbortController();
    setFailed(false);
    fetch(`/effects/code/${id}.json`, { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((c) => setCode({ id, ...c }))
      .catch(() => { if (!stop.signal.aborted) setFailed(true); });
    return () => stop.abort();
  }, [id]);
  const mine = code?.id === id ? code : null;
  const ref = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState<number | undefined>();
  const [copied, setCopied] = useState(false);
  const slider = useRef<HTMLInputElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const fw = useFramework();
  const e: Effect = EFFECTS[index];
  // Sixty times a second, so past React.
  const show = (t: number) => {
    if (slider.current) slider.current.value = String(t);
    if (clock.current) clock.current.textContent = `${(t * e.seconds).toFixed(1)} s`;
  };
  const step = useCallback((by: number) => { setAt(undefined); setCopied(false); go((index + by + EFFECTS.length) % EFFECTS.length); }, [index, go]);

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
        <div className="flex min-w-0 flex-col p-5 sm:p-8 lg:min-h-0">
          <div className="flex items-center justify-center lg:min-h-0 lg:flex-1"><PenEffect key={e.id} effect={e} at={at} accent={accent} onTime={show} className="max-h-full" /></div>
          <label className="mt-4 flex items-center gap-4 text-[13px] text-muted-foreground">
            <button type="button" onClick={() => setAt(at === undefined ? Number(slider.current?.value ?? e.still) : undefined)} className="-ml-3 h-9 w-16 rounded-full text-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">{at === undefined ? 'Hold' : 'Play'}</button>
            <input ref={slider} type="range" min={0} max={0.999} step={0.001} defaultValue={e.still} onChange={(ev) => setAt(Number(ev.target.value))} aria-label="Moment in the loop" className="h-6 min-w-0 flex-1" style={{ accentColor: accent }} />
            <span ref={clock} className="w-14 text-right tabular-nums" />
          </label>
        </div>
        <div className="flex min-h-0 min-w-0 flex-col border-t max-lg:h-[42rem] lg:border-l lg:border-t-0">
          <div className="flex items-center gap-1 p-3 pl-6">
            <h2 className="mr-auto font-serif text-2xl tracking-[-0.015em]">{e.title}</h2>
            <button type="button" aria-label="Previous drawing" onClick={() => step(-1)} className={round}><ChevronLeft className="size-5" /></button>
            <button type="button" aria-label="Next drawing" onClick={() => step(1)} className={round}><ChevronRight className="size-5" /></button>
            <button type="button" aria-label="Close" onClick={() => ref.current?.close()} className={round}><X className="size-5" /></button>
          </div>
          <p className="px-6 text-[15px] leading-relaxed text-muted-foreground">{e.note}</p>
          <AskAi key={`ask-${e.id}`} id={e.id} accent={accent} />
          <div className="p-6 pt-4">
            <div className="mb-2 flex gap-5">
              {FRAMEWORKS.map((f) => (
                <button key={f} type="button" aria-pressed={fw === f} onClick={() => setFramework(f)} className="h-9 text-[13px] text-muted-foreground decoration-1 underline-offset-8 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:text-foreground aria-pressed:underline">{FRAMEWORK_LABEL[f]}</button>
              ))}
            </div>
            <Command key={e.id + fw} text={installCommands(`fx-${e.id}`)[fw]} label="Install command" />
            <pre className="mt-3 overflow-x-auto font-mono text-[12px] leading-[1.65] text-muted-foreground">{usage(e.id)[fw]}</pre>
          </div>
          <div className="flex items-center border-t py-1 pl-6 pr-3 text-[13px] text-muted-foreground">
            <span className="mr-auto">The drawing, {lines} lines</span>
            <button
              type="button"
              disabled={!mine}
              onClick={() => mine && navigator.clipboard.writeText(mine.text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); })}
              className="inline-flex h-10 items-center gap-2 px-3 text-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? 'Copied' : 'Copy the code'}
            </button>
          </div>
          {mine
            ? <div tabIndex={0} aria-label="Code" className="min-h-0 flex-1 overflow-auto border-t bg-background p-6 font-mono text-[12px] leading-[1.65]" dangerouslySetInnerHTML={{ __html: mine.html }} />
            : <p className="min-h-0 flex-1 border-t bg-background p-6 text-[13px] text-muted-foreground">{failed ? <>The code did not load. It is <a className="underline underline-offset-4" href={`${REPO}/blob/main/registry/fx/${id}.ts`}>on GitHub</a>.</> : null}</p>}
        </div>
      </div>
    </dialog>
  );
}
