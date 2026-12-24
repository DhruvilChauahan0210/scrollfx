'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Sparkle } from 'lucide-react';
import { withWish } from '@/lib/ai-ask';

const got = new Map<string, Promise<string>>();
/** The message for one drawing, fetched once. */
const message = (id: string) => {
  let m = got.get(id);
  if (!m) {
    m = fetch(`/effects/ai/${id}.md`).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))));
    m.catch(() => got.delete(id));
    got.set(id, m);
  }
  return m;
};

/** Safari copies only straight after a click, so it is given a promise of the text, not the text. */
const copy = (text: Promise<string>) =>
  typeof ClipboardItem === 'undefined' || !navigator.clipboard.write
    ? text.then((t) => navigator.clipboard.writeText(t))
    : navigator.clipboard.write([new ClipboardItem({ 'text/plain': text.then((t) => new Blob([t], { type: 'text/plain' })) })]);

function useCopy(id: string, accent: string) {
  const [state, setState] = useState<'' | 'copied' | 'failed'>('');
  const timer = useRef(0);
  useEffect(() => { setState(''); return () => clearTimeout(timer.current); }, [id]);
  const run = (wish = '') => copy(message(id).then((m) => withWish(m, wish, accent))).then(() => setState('copied'), () => setState('failed')).finally(() => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState(''), 4000);
  });
  return [state, run] as const;
}

/** On a drawing in the sheet: one click, no questions. */
export function CopyForAi({ id, title, accent, className = '' }: { id: string; title: string; accent: string; className?: string }) {
  const [state, run] = useCopy(id, accent);
  return (
    <button type="button" aria-label={`Copy ${title} for AI`} onPointerEnter={() => message(id).catch(() => {})} onClick={() => run()} className={`inline-flex h-9 items-center gap-2 border bg-card px-3 text-[13px] outline-none transition-opacity hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring ${state ? '!opacity-100' : ''} ${className}`}>
      {state === 'copied' ? <Check className="size-4" /> : <Sparkle className="size-4" />}
      <span aria-live="polite">{state === 'copied' ? 'Paste it in a chat' : state === 'failed' ? 'Try again' : 'Copy for AI'}</span>
    </button>
  );
}

/** Beside an open drawing: say what you want first, if you like. */
export function AskAi({ id, accent }: { id: string; accent: string }) {
  const [wish, setWish] = useState('');
  const [state, run] = useCopy(id, accent);
  useEffect(() => { message(id).catch(() => {}); }, [id]);
  return (
    <form className="px-6 pt-5" onSubmit={(ev) => { ev.preventDefault(); run(wish); }}>
      <div className="flex border bg-background has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring">
        <input value={wish} onChange={(ev) => setWish(ev.target.value)} aria-label="What should the AI do with it?" placeholder="Put it on my 404 page, in green" className="h-11 min-w-0 flex-1 bg-transparent pl-4 pr-2 text-[15px] outline-none placeholder:text-muted-foreground max-sm:text-base" />
        <button type="submit" className="inline-flex h-11 w-[8.75rem] shrink-0 items-center justify-center gap-2 bg-primary text-[13px] text-primary-foreground outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card">
          {state === 'copied' ? <Check className="size-4" /> : <Sparkle className="size-4" />} {state === 'copied' ? 'Copied' : 'Copy for AI'}
        </button>
      </div>
      <p aria-live="polite" className="mt-2 min-h-[2lh] text-[13px] leading-snug text-muted-foreground">
        {state === 'copied' ? 'Now paste it into the chat.' : state === 'failed' ? 'That did not copy. Try once more.' : 'Say what you want, or leave it empty. Paste it into any AI chat: the code goes with it.'}
      </p>
    </form>
  );
}
