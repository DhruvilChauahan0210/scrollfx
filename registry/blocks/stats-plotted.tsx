'use client';

/**
 * stats-plotted — a row of figures that count up, each over a gauge a pen
 * plots tick by tick, clockwise, as the figure arrives: the ticks in ink, a
 * band in the accent colour out to the figure's share of the dial, and a
 * needle pointing at it.
 *
 * Each gauge is an ink-progress, variant="gauge", drawn as an ornament: the
 * figure under it is the one read out.
 *
 * Built on svg-scroll-draw (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 * Needs: react, svg-scroll-draw, lib/plotter and the ink-progress component (installed with it).
 * Styling: Tailwind CSS with shadcn/ui tokens. The heading takes one emphasised
 * word between asterisks, set in `font-serif`.
 *
 * The default figures are placeholders: pass your own. The figures are in the
 * server HTML (each counter renders its final number); the gauges are drawn in
 * the browser, each finishing as it reaches the middle of the screen, and each
 * is seeded from its label. Reduced motion shows the final figures and the
 * gauges drawn.
 */

import { ScrollCounter } from 'svg-scroll-draw/react';
import { scrollWindow, seedOf } from '@/lib/plotter';
import { InkProgress } from '@/components/scrollfx/ink-progress';

export interface Figure {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
  /** How far round the gauge the accent band goes, 0 to 1. */
  share?: number;
}

export interface StatsPlottedProps {
  eyebrow?: string;
  heading?: string;
  description?: string;
  figures?: Figure[];
  caption?: string;
  accent?: string;
  className?: string;
}

const SAMPLES: Figure[] = [
  { value: 120, suffix: '+', label: 'Sample figure: teams on board', share: 0.6 },
  { value: 99.9, decimals: 1, suffix: '%', label: 'Sample figure: uptime', share: 0.999 },
  { value: 4.8, decimals: 1, suffix: '/5', label: 'Sample figure: average rating', share: 0.96 },
  { value: 36, suffix: ' h', label: 'Sample figure: hours saved a month', share: 0.45 },
];

function Heading({ text }: { text: string }) {
  return <>{text.split(/(\*[^*]+\*)/).map((p, i) => (p.startsWith('*') ? <em key={i} className="italic">{p.slice(1, -1)}</em> : <span key={i}>{p}</span>))}</>;
}

export function StatsPlotted({
  eyebrow = 'In numbers',
  heading = 'The figures, *plotted*.',
  description = 'Placeholder figures: replace them with your own before you ship.',
  figures = SAMPLES,
  caption = 'Fig. — Sample figures, not measurements',
  accent = '#e0482a',
  className = '',
}: StatsPlottedProps) {
  return (
    <section className={`mx-auto max-w-7xl px-6 py-28 sm:px-10 ${className}`}>
      <div className="max-w-2xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{eyebrow}</p>
        <h2 className="mt-6 font-serif text-[clamp(2.6rem,5vw,4.2rem)] leading-[0.98] tracking-[-0.03em]">
          <Heading text={heading} />
        </h2>
        {description && <p className="mt-6 max-w-lg text-pretty text-[17px] leading-relaxed text-muted-foreground">{description}</p>}
      </div>

      <ul className="mt-16 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
        {figures.map((s) => (
          <li key={s.label} className="border-t pt-8">
            {/* Ticked clockwise as the figure arrives, then the band out to its share and the needle; seeded from its label. */}
            <div className="size-28">
              <InkProgress variant="gauge" value={s.share ?? 0.7} max={1} showValue={false} size={112} strokeWidth={1} seed={seedOf(s.label)} accent={accent} decorative />
            </div>
            <p className="mt-8 font-serif text-6xl tracking-[-0.03em] tabular-nums">
              {s.prefix}
              <ScrollCounter to={s.value} decimals={s.decimals ?? 0} trigger={scrollWindow()} />
              {s.suffix}
            </p>
            <p className="mt-3 max-w-[16rem] text-pretty text-[15px] leading-relaxed text-muted-foreground">{s.label}</p>
          </li>
        ))}
      </ul>
      {caption && <p className="mt-14 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{caption}</p>}
    </section>
  );
}
