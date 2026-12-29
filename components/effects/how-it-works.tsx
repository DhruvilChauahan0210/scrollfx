'use client';

import { useEffect, useRef, useState } from 'react';
import type { More } from '@/lib/effects-more';
import { clamp, drawAt, ease, lerp, type Effect } from '@/lib/pen';

/**
 * The drawing stays in view and the reader's scroll turns it, resting at each
 * moment while its text goes by. The parts are named while it rests.
 */
export function HowItWorks({ effect: e, more, accent }: { effect: Effect; more: More; accent: string }) {
  const [w, h] = e.size;
  const { steps } = more;
  const [step, setStep] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const names = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const c = canvas.current!, items = [...list.current!.children] as HTMLElement[];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    const show = () => {
      frame = 0;
      const fig = figure.current!.getBoundingClientRect();
      if (fig.bottom < -200 || fig.top > innerHeight + 200) return;
      // The line the text is read at: beside the drawing, or half way between it and the bottom of a phone.
      const beside = getComputedStyle(figure.current!.parentElement!).gridTemplateColumns.includes(' ');
      const line = beside ? fig.top + fig.height / 2 : (fig.bottom + innerHeight) / 2;
      const mids = items.map((el) => { const r = el.getBoundingClientRect(); return (r.top + r.bottom) / 2; });
      let i = mids.findIndex((m) => m > line);
      if (i < 0) i = mids.length;
      const pos = i === 0 ? 0 : i === mids.length ? mids.length - 1 : i - 1 + (line - mids[i - 1]) / (mids[i] - mids[i - 1]);
      const from = Math.min(Math.floor(pos), steps.length - 2), k = pos - from, now = Math.round(pos);
      const t = still ? steps[now].at : lerp(steps[from].at, steps[from + 1].at, ease(k, 0.28, 0.72));
      drawAt(c, e, t % 1, { accent });
      setStep(now);
      names.current!.style.opacity = String(still ? 1 : clamp((Math.abs(k - 0.5) - 0.22) / 0.06));
    };
    const ask = () => { frame ||= requestAnimationFrame(show); };
    show();
    const size = new ResizeObserver(ask), theme = new MutationObserver(ask);
    size.observe(c);
    size.observe(list.current!);
    theme.observe(document.documentElement, { attributeFilter: ['class', 'data-theme'] });
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      theme.disconnect();
      removeEventListener('scroll', ask);
      removeEventListener('resize', ask);
    };
  }, [e, steps, accent]);

  return (
    <section aria-labelledby="how" className="pt-20 sm:pt-32">
      <h2 id="how" className="max-w-[22ch] font-serif text-[clamp(2rem,3.6vw,3.4rem)] leading-[1.02] tracking-[-0.025em] text-balance">{more.heading}</h2>
      <p className="mt-5 max-w-[56ch] text-[17px] leading-relaxed text-muted-foreground">{more.lead}</p>
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] lg:mt-12 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-x-16" style={{ '--sheet': w / h > 1.7 ? '62vh' : '80vh' } as React.CSSProperties}>
        <div ref={figure} className="sticky top-14 z-10 -mx-6 border-y bg-card px-3 py-3 sm:-mx-10 sm:px-10 lg:top-[calc(50vh+1.75rem-var(--sheet)/2)] lg:mx-0 lg:flex lg:h-(--sheet) lg:items-center lg:self-start lg:border lg:p-8">
          <div className="relative mx-auto w-full max-lg:max-w-[calc(38vh*var(--ratio))] lg:max-w-[calc(66vh*var(--ratio))]" style={{ '--ratio': w / h } as React.CSSProperties}>
            <canvas ref={canvas} role="img" aria-label={`${steps[step].name}: ${steps[step].marks.map(([label]) => label).join(', ') || e.title}`} className="block w-full" style={{ aspectRatio: `${w} / ${h}` }} />
            <div ref={names} aria-hidden>
              <svg viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 size-full overflow-visible">
                {steps[step].marks.map(([label, [px, py], [x, y]]) => (
                  <g key={label}>
                    {/* A line of paper under the line, so that it can be followed across the drawing. */}
                    <line x1={px} y1={py} x2={x} y2={y} stroke="var(--card)" strokeWidth="5" vectorEffect="non-scaling-stroke" />
                    <line x1={px} y1={py} x2={x} y2={y} stroke="currentColor" vectorEffect="non-scaling-stroke" />
                    <circle cx={px} cy={py} r={w / 160} fill="currentColor" stroke="var(--card)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                  </g>
                ))}
              </svg>
              {steps[step].marks.map(([label, [px, py], [x, y]]) => (
                <span
                  key={label}
                  className="absolute w-max bg-card px-1 text-[12px] leading-tight sm:text-[14px]"
                  style={{
                    left: `${(x / w) * 100}%`,
                    top: `${(y / h) * 100}%`,
                    // No wider than there is room on its side.
                    maxWidth: x === px ? '7.5rem' : `min(11rem, calc(${((x < px ? x : w - x) / w) * 100}% + 8px))`,
                    textAlign: x === px ? 'center' : x < px ? 'right' : 'left',
                    transform: `translate(${x === px ? '-50%' : x < px ? '-100%' : '0'}, ${x === px ? (y < py ? '-100%' : '0') : '-50%'})`,
                  }}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
        <ol ref={list} className="max-lg:pt-4">
          {steps.map((s, i) => (
            <li key={s.name} aria-current={i === step ? 'step' : undefined} className="flex min-h-[52svh] flex-col justify-center text-muted-foreground transition-colors duration-300 first:min-h-[58svh] last:min-h-[58svh] aria-[current]:text-foreground lg:min-h-[64vh] lg:first:min-h-(--sheet) lg:last:min-h-(--sheet)">
              <h3 className="font-serif text-[1.7rem] leading-[1.1] tracking-[-0.02em] sm:text-[2.1rem]">{s.name}</h3>
              <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
