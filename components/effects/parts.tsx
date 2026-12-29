'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { Check, Copy } from 'lucide-react';
import { setFramework, useFramework } from '@/components/office/framework';
import { NewProject } from '@/components/site/new-project';
import { FRAMEWORKS, FRAMEWORK_LABEL, type Framework } from '@/lib/frameworks';
import type { Effect } from '@/lib/pen';
import { installCommands, REPO } from '@/lib/site';
import { onPaper, type Paper } from '@/components/effects/save-it';
import { PenEffect } from '@/registry/ui/pen-effect';

/** What an open drawing is made of, in the gallery's plate and on the drawing's own page. */

export const PENS = [
  ['Vermilion', '#e0482a'],
  ['Cobalt', '#2f62d9'],
  ['Moss', '#5c8a3a'],
  ['Ochre', '#c98a12'],
  ['Plum', '#a2477e'],
] as const;

export const wide = (e: Effect) => e.size[0] > 500;

/** The colour of the second pen, picked from five. */
export function PenPicker({ accent, setAccent, className = '' }: { accent: string; setAccent: (hex: string) => void; className?: string }) {
  return (
    <fieldset className={`flex flex-wrap items-center sm:gap-1 ${className}`}>
      <legend className="sr-only">Colour of the second pen</legend>
      <span aria-hidden className="mr-1 w-[4.6rem] sm:mr-3 whitespace-nowrap text-[13px] text-muted-foreground max-[359px]:w-full">Second pen</span>
      {PENS.map(([name, hex]) => (
        <label key={hex} title={name} className="grid size-9 cursor-pointer place-items-center rounded-full has-[:checked]:ring-1 has-[:checked]:ring-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
          <input type="radio" name="pen" value={hex} checked={accent === hex} onChange={() => setAccent(hex)} className="sr-only" aria-label={name} />
          <span className="size-5 rounded-full" style={{ background: hex }} />
        </label>
      ))}
    </fieldset>
  );
}

/** One line of a terminal, and a button that copies it. */
export function Command({ text, label }: { text: string; label: string }) {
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

/** The drawing, playing, and a slider that holds any moment of it. Key it by the drawing. */
export function Player({ effect: e, accent, label, className = '', max, paper, now }: { effect: Effect; accent: string; label?: string; className?: string; /** The drawing's widest, as a CSS length. */ max?: string; /** Shown on this instead of the page. */ paper?: Paper; /** Kept at the moment on screen. */ now?: RefObject<number> }) {
  const [at, setAt] = useState<number | undefined>();
  const slider = useRef<HTMLInputElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  // Sixty times a second, so past React.
  const show = (t: number) => {
    if (now) now.current = t;
    if (slider.current) slider.current.value = String(t);
    if (clock.current) clock.current.textContent = `${(t * e.seconds).toFixed(1)} s`;
  };
  // While it plays the next moment is in the new ink; one that is held has to be drawn again.
  const held = at !== undefined || (typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  return (
    <div className={`flex min-w-0 flex-col ${className}`}>
      <div className="mx-auto flex w-full items-center justify-center lg:min-h-0 lg:flex-1" style={{ maxWidth: max, ...(paper && onPaper(paper)) }}>
        <PenEffect key={held ? paper?.name : undefined} effect={e} at={at} accent={accent} label={label} onTime={show} className="max-h-full" />
      </div>
      <label className="mt-4 flex items-center gap-4 text-[13px] text-muted-foreground">
        <button type="button" onClick={() => setAt(at === undefined ? Number(slider.current?.value ?? e.still) : undefined)} className="-ml-3 h-9 w-16 rounded-full text-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">{at === undefined ? 'Hold' : 'Play'}</button>
        <input ref={slider} type="range" min={0} max={0.999} step={0.001} defaultValue={e.still} onChange={(ev) => setAt(Number(ev.target.value))} aria-label="Moment in the loop" className="h-6 min-w-0 flex-1" style={{ accentColor: accent }} />
        <span ref={clock} className="w-14 text-right tabular-nums" />
      </label>
    </div>
  );
}

/** How a drawing is used once it is installed. */
const usage = (id: string): Record<Framework, string> => ({
  react: `import { PenEffect } from '@/components/scrollfx/pen-effect';\nimport { ${id} } from '@/components/scrollfx/fx/${id}';\n\n<PenEffect effect={${id}} />`,
  vue: `import PenEffect from '@/components/scrollfx/PenEffect.vue';\nimport { ${id} } from '@/components/scrollfx/fx/${id}';\n\n<PenEffect :effect="${id}" />`,
  svelte: `import PenEffect from '$lib/components/scrollfx/PenEffect.svelte';\nimport { ${id} } from '$lib/components/scrollfx/fx/${id}';\n\n<PenEffect effect={${id}} />`,
});

/** The install line and the first lines of code, in the reader's framework. */
export function Install({ id }: { id: string }) {
  const fw = useFramework();
  return (
    <div>
      <div className="mb-2 flex gap-5">
        {FRAMEWORKS.map((f) => (
          <button key={f} type="button" aria-pressed={fw === f} onClick={() => setFramework(f)} className="h-9 text-[13px] text-muted-foreground decoration-1 underline-offset-8 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:text-foreground aria-pressed:underline">{FRAMEWORK_LABEL[f]}</button>
        ))}
      </div>
      <Command key={id + fw} text={installCommands(`fx-${id}`)[fw]} label="Install command" />
      <p className="mt-2 text-[12px] leading-snug text-muted-foreground"><NewProject fw={fw} /></p>
      <pre tabIndex={0} aria-label="How to use it" className="mt-3 overflow-x-auto pb-3 font-mono text-[11.5px] leading-[1.7] text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">{usage(id)[fw]}</pre>
    </div>
  );
}

type Loaded = { id: string; text: string; html: string };

/** The drawing's own code, fetched when it is shown. */
export function Code({ id, lines, className }: { id: string; lines: number; className: string }) {
  const [code, setCode] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const stop = new AbortController();
    setFailed(false);
    setCopied(false);
    fetch(`/effects/code/${id}.json`, { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((c) => setCode({ id, ...c }))
      .catch(() => { if (!stop.signal.aborted) setFailed(true); });
    return () => stop.abort();
  }, [id]);
  const mine = code?.id === id ? code : null;
  return (
    <>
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
        ? <div tabIndex={0} aria-label="Code" className={`overflow-auto border-t bg-background p-6 font-mono text-[12px] leading-[1.65] ${className}`} dangerouslySetInnerHTML={{ __html: mine.html }} />
        : <p className={`border-t bg-background p-6 text-[13px] text-muted-foreground ${className}`}>{failed ? <>The code did not load. It is <a className="underline underline-offset-4" href={`${REPO}/blob/main/registry/fx/${id}.ts`}>on GitHub</a>.</> : null}</p>}
    </>
  );
}
