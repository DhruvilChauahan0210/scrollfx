'use client';

/**
 * features-annotated — features marked up by hand as they are read: a phrase
 * underlined, one circled, one boxed, one highlighted, one struck through and
 * one crossed off, and what every plan includes bracketed in the margin. Each
 * mark is svg-scroll-draw/annotate's (rough-notation's marks, drawn by
 * svg-scroll-draw's pen): it inks in as its words rise and is finished as they
 * reach the middle of the screen, the pen going over it twice.
 *
 * Built on svg-scroll-draw (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 * Needs: react, svg-scroll-draw 2.34 or later (svg-scroll-draw/annotate) and
 * lib/plotter (installed with it).
 * Styling: Tailwind CSS with shadcn/ui tokens. Headings are set in `font-serif`.
 *
 * Mark a phrase with asterisks: `Answers in *under a second*`. Emphasis is
 * marked in the accent, corrections (box, strike-through, crossed-off) in ink.
 * The marks are seeded, so they land the same on every visit, and redrawn to
 * fit when the layout or the fonts change. The words are plain text; the marks
 * are aria-hidden. Reduced motion shows every mark drawn.
 */

import type { ReactNode } from 'react';
import { Annotate, type AnnotationType } from 'svg-scroll-draw/annotate/react';
import { scrollWindow } from '@/lib/plotter';

export interface AnnotatedFeature {
  /** The phrase between asterisks gets the mark. */
  title: string;
  description: string;
  /** `underline`, `circle`, `box`, `highlight`, `strike-through`, `crossed-off` or `bracket`. */
  mark: AnnotationType;
}

export interface FeaturesAnnotatedProps {
  eyebrow?: string;
  /** The phrase between asterisks is highlighted. */
  heading?: string;
  description?: string;
  /** A short list beside the heading, bracketed in the margin. Empty to leave it out. */
  included?: string[];
  includedLabel?: string;
  features?: AnnotatedFeature[];
  /** The colour of the emphasis marks. */
  accent?: string;
  /** Shapes every mark's wobble: the same seed, the same marks. */
  seed?: number;
  className?: string;
}

const DEFAULT_FEATURES: AnnotatedFeature[] = [
  { title: 'Set up in *one afternoon*', description: 'Paste a script tag or install the SDK. The first dashboard builds itself from the events you already send.', mark: 'underline' },
  { title: 'Answers in *under a second*', description: 'Queries run on a columnar store, kept warm for the questions your team asks most.', mark: 'circle' },
  { title: '*One definition* per metric', description: 'Revenue means the same thing in every chart, report and alert: each metric is defined once, in code.', mark: 'box' },
  { title: 'Reports that *say what moved*', description: 'Each Monday’s email leads with the three numbers that changed most since last week, and why.', mark: 'highlight' },
  { title: 'Live links, not *spreadsheet exports*', description: 'Share a link instead of a file: everyone sees today’s numbers, and nobody works from last month’s.', mark: 'strike-through' },
  { title: 'No *per-seat* pricing', description: 'Invite the whole company. Plans are priced by the events you send, never by the people who look.', mark: 'crossed-off' },
];

const DEFAULT_INCLUDED = ['Unlimited viewers', 'A year of history', 'Exports to CSV and SQL', 'Support from the people who built it'];

/** Corrections are made in ink; emphasis in the accent. */
const IN_INK: AnnotationType[] = ['box', 'strike-through', 'crossed-off'];

/**
 * One mark on its words. The mark's svg goes in beside the words, inside this
 * span, and is sized to them: it moves with them, and is measured by their box.
 * Each is drawn by its own scroll window, the same one every scrollfx drawing
 * uses (scrollWindow): from its centre at 115% of the screen to the middle.
 */
function Mark({ type, seed, accent, children }: { type: AnnotationType; seed: number; accent: string; children: ReactNode }) {
  return (
    <span className={`relative whitespace-nowrap [&>svg]:size-full! ${type === 'highlight' ? '[&>svg]:opacity-30 dark:[&>svg]:opacity-45' : ''}`}>
      <Annotate type={type} scroll {...scrollWindow()} seed={seed} color={IN_INK.includes(type) ? undefined : accent} strokeWidth={1.6}>
        {children}
      </Annotate>
    </span>
  );
}

/** Text with its phrase between asterisks marked. */
function Marked({ text, type, seed, accent }: { text: string; type: AnnotationType; seed: number; accent: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/).map((part, i) =>
        part.startsWith('*') ? (
          <Mark key={i} type={type} seed={seed} accent={accent}>
            {part.slice(1, -1)}
          </Mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export function FeaturesAnnotated({
  eyebrow = 'Features',
  heading = 'Numbers your team will *actually read*.',
  description = 'Every chart is plain enough to take in at a glance, and every report leads with what changed since the last one.',
  included = DEFAULT_INCLUDED,
  includedLabel = 'In every plan',
  features = DEFAULT_FEATURES,
  accent = '#e0482a',
  seed = 11,
  className = '',
}: FeaturesAnnotatedProps) {
  return (
    <section className={`mx-auto max-w-7xl px-6 py-28 sm:px-10 ${className}`}>
      <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-12">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{eyebrow}</p>
          <h2 className="mt-6 font-serif text-[clamp(2.6rem,5vw,4.2rem)] leading-[1.02] tracking-[-0.03em]">
            <Marked text={heading} type="highlight" seed={seed} accent={accent} />
          </h2>
          <p className="mt-6 max-w-lg text-pretty text-[17px] leading-relaxed text-muted-foreground">{description}</p>
        </div>
        {included.length > 0 && (
          <div className="pl-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{includedLabel}</p>
            {/* The list is bracketed on its left, in the margin, as it reaches the middle of the screen. */}
            <div className="relative mt-5 [&>svg]:size-full!">
              <Annotate type="bracket" brackets="left" customElement="ul" scroll {...scrollWindow()} seed={seed + 1} color={accent} strokeWidth={1.6} className="space-y-2.5 text-[15px]">
                {included.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </Annotate>
            </div>
          </div>
        )}
      </div>

      <div className="mt-20 grid gap-x-12 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <article key={f.title} className="border-t pt-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">No. {String(i + 1).padStart(2, '0')}</p>
            <h3 className="mt-5 text-balance font-serif text-[1.7rem] leading-[1.2] tracking-[-0.02em]">
              <Marked text={f.title} type={f.mark} seed={seed + 2 + i} accent={accent} />
            </h3>
            <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">{f.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
