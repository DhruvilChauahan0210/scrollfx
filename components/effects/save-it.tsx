'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Effect } from '@/lib/pen';
import { Cancelled, toGif, toPng, toVideo, videoSeconds } from '@/lib/save-effect';

/** What a drawing can be saved on. `null` for the page's own paper and ink, whichever theme it is in. */
export const PAPERS = [
  { name: 'This page', back: null, ink: null },
  { name: 'White', back: '#ffffff', ink: '#1a1813' },
  { name: 'Black', back: '#000000', ink: '#ffffff' },
  { name: 'Green screen', back: '#00b140', ink: '#1a1813' },
  { name: 'See-through, dark ink', back: '', ink: '#1a1813' },
  { name: 'See-through, light ink', back: '', ink: '#f8f6f1' },
] as const;
export type Paper = (typeof PAPERS)[number];

/** Squares behind what is see-through, dark or light enough for the ink on them to be read. */
const squares = (ink: string) => (ink === '#1a1813' ? 'repeating-conic-gradient(#fff 0 25%, #e4e4e4 0 50%) 0 0 / 20px 20px' : 'repeating-conic-gradient(#3a3a38 0 25%, #2a2a28 0 50%) 0 0 / 20px 20px');
export const onPaper = ({ back, ink }: Paper) => (ink === null ? undefined : { background: back || squares(ink), color: ink });

export function PaperPicker({ paper, setPaper, className = '' }: { paper: Paper; setPaper: (p: Paper) => void; className?: string }) {
  return (
    <fieldset className={`flex flex-wrap items-center sm:gap-1 ${className}`}>
      <legend className="sr-only">What it is drawn on</legend>
      <span aria-hidden className="mr-1 w-[4.6rem] sm:mr-3 whitespace-nowrap text-[13px] text-muted-foreground max-[359px]:w-full">Paper</span>
      {PAPERS.map((p) => (
        <label key={p.name} title={p.name} className="grid size-9 cursor-pointer place-items-center rounded-full has-[:checked]:ring-1 has-[:checked]:ring-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
          <input type="radio" name="paper" checked={paper.name === p.name} onChange={() => setPaper(p)} className="sr-only" aria-label={p.name} />
          <span className="size-5 rounded-full border border-foreground/40" style={onPaper(p) ?? { background: 'var(--card)' }} />
        </label>
      ))}
      <span aria-hidden className="ml-2 text-[13px] text-muted-foreground max-sm:w-full max-sm:ml-0">{paper.name}</span>
    </fieldset>
  );
}

const KINDS = [['gif', 'Save GIF'], ['video', 'Save video'], ['png', 'Save picture']] as const;
type Kind = (typeof KINDS)[number][0];

/** The drawing as a file, in the pens and on the paper it is shown in. `now` is the moment on screen, for the picture. */
export function SaveIt({ effect, name, accent, paper, now, sheet }: { effect: Effect; /** Of the file. */ name: string; accent: string; paper: Paper; now: RefObject<number>; /** Where it is shown. */ sheet: RefObject<HTMLElement | null> }) {
  const [busy, setBusy] = useState<Kind | null>(null);
  const [said, setSaid] = useState('');
  const bar = useRef<HTMLSpanElement>(null);
  const stop = useRef<AbortController>(undefined);
  useEffect(() => () => stop.current?.abort(), []);

  const save = async (kind: Kind) => {
    const { signal } = (stop.current = new AbortController());
    setBusy(kind);
    setSaid('');
    const progress = (share: number) => { if (bar.current) bar.current.style.transform = `scaleX(${share})`; };
    const page = getComputedStyle(sheet.current!);
    const back = paper.ink === null ? page.backgroundColor : paper.back || null;
    const look = { back, ink: paper.ink ?? page.color, accent };
    try {
      let blob: Blob, ext: string = kind;
      if (kind === 'video') ({ blob, ext } = await toVideo(effect, { ...look, back: back ?? (paper.ink === '#1a1813' ? '#ffffff' : '#000000') }, progress, signal));
      else blob = kind === 'gif' ? await toGif(effect, look, progress, signal) : await toPng(effect, look, now.current);
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `${name}.${ext}` });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
      const mb = blob.size / 1e6;
      setSaid(`Saved ${name}.${ext}, ${mb < 0.95 ? `${Math.ceil(mb * 100) * 10} KB` : `${mb.toFixed(1)} MB`}.${kind === 'video' && !back ? ' A video cannot be see-through, so it has a plain background.' : ''}`);
    } catch (e) {
      setSaid(e instanceof Cancelled ? 'Stopped.' : e instanceof Error ? e.message : 'That did not work. Try once more.');
    }
    setBusy(null);
  };

  return (
    <div className="mt-4 border-t pt-5">
      <div className="flex flex-wrap items-center gap-2">
        {KINDS.map(([kind, label]) => (
          <button key={kind} type="button" disabled={!!busy} onClick={() => save(kind)} className="h-11 bg-primary px-3 text-[14px] text-primary-foreground outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:opacity-40">{label}</button>
        ))}
      </div>
      <span aria-hidden className={`mt-3 block h-0.5 bg-border ${busy ? '' : 'invisible'}`}><span key={busy} ref={bar} className="block h-full origin-left bg-foreground" style={{ transform: 'scaleX(0)' }} /></span>
      <div className="mt-2 flex items-start gap-4">
        <p role="status" className="min-w-0 flex-1 min-h-[2lh] text-[13px] leading-snug text-muted-foreground sm:min-h-[1lh]">
          {busy === 'video' ? `Recording ${Math.round(videoSeconds(effect))} seconds as it plays. Keep this tab in front.` : busy ? 'Drawing it.' : said || 'Made in your browser, in the pen and on the paper you picked.'}
        </p>
        {busy && busy !== 'png' && <button type="button" onClick={() => stop.current?.abort()} className="-my-2.5 h-10 px-2 text-[14px] underline decoration-1 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">Stop</button>}
      </div>
    </div>
  );
}
