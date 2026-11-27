'use client';

/**
 * hatch-highlight — a large statement whose key phrases a pen hatches over as
 * they are read: diagonal strokes plotted one after another, the way you would
 * mark up a proof. Each phrase is an ink-highlight, hatch-fill.
 *
 * Built on svg-scroll-draw (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 * Needs: react and the ink-highlight component (installed with it).
 * Styling: Tailwind CSS with shadcn/ui tokens. The statement is set in `font-serif`.
 *
 * Mark a phrase with asterisks: `Most sections *sit still*.` Each mark is
 * measured and hatched to fit, and again when the layout changes. The words
 * are plain text throughout. Reduced motion shows the hatching drawn.
 */

import { InkHighlight } from '@/components/scrollfx/ink-highlight';

export interface HatchHighlightProps {
  eyebrow?: string;
  /** The statement. Phrases between asterisks get hatched. */
  text?: string;
  /** The hatching's colour. */
  accent?: string;
  className?: string;
}

export function HatchHighlight({
  eyebrow = 'In short',
  text = 'Most sections *sit still*. These are *drawn in* as you read, every line plotted by a pen that keeps pace *with the reader*.',
  accent = '#e0482a',
  className = '',
}: HatchHighlightProps) {
  return (
    <section className={`mx-auto max-w-5xl px-6 py-32 sm:px-10 ${className}`}>
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{eyebrow}</p>
      <div className="mt-10 text-balance font-serif text-[clamp(2.2rem,4.8vw,4.4rem)] leading-[1.12] tracking-[-0.025em]">
        {text.split(/(\*[^*]+\*)/).map((part, i) =>
          part.startsWith('*') ? (
            // Hatched as the phrase rises, the last stroke landing as it
            // reaches the middle of the screen. Kept on one line.
            <InkHighlight key={i} variant="hatch-fill" accent={accent} className="whitespace-nowrap">
              {part.slice(1, -1)}
            </InkHighlight>
          ) : (
            <span key={i}>{part}</span>
          ),
        )}
      </div>
    </section>
  );
}
