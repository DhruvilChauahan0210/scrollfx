<script lang="ts" module>
  /**
   * features-annotated — features marked up by hand as they are read: a phrase
   * underlined, one circled, one boxed, one highlighted, one struck through and
   * one crossed off, and what every plan includes bracketed in the margin. Each
   * mark is svg-scroll-draw/annotate's (rough-notation's marks, drawn by
   * svg-scroll-draw's pen): it inks in as its words rise and is finished as they
   * reach the middle of the screen, the pen going over it twice.
   *
   * Built on svg-scroll-draw (MIT): https://github.com/DhruvilChauahan0210/scrollfx
   * Needs: svelte 5, svg-scroll-draw 2.34 or later (svg-scroll-draw/annotate) and
   * lib/plotter (installed with it).
   * Styling: Tailwind CSS with shadcn-svelte tokens. Headings are set in `font-serif`.
   *
   * Mark a phrase with asterisks: `Answers in *under a second*`. Emphasis is
   * marked in the accent, corrections (box, strike-through, crossed-off) in ink.
   * The marks are seeded, so they land the same on every visit, and redrawn to
   * fit when the layout or the fonts change. The words are plain text; the marks
   * are aria-hidden. Reduced motion shows every mark drawn.
   */
  import type { AnnotationType } from 'svg-scroll-draw/annotate';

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
</script>

<script lang="ts">
  import { annotateAction } from 'svg-scroll-draw/annotate/svelte';
  import { scrollWindow } from '$lib/plotter';

  let {
    eyebrow = 'Features',
    heading = 'Numbers your team will *actually read*.',
    description = 'Every chart is plain enough to take in at a glance, and every report leads with what changed since the last one.',
    included = ['Unlimited viewers', 'A year of history', 'Exports to CSV and SQL', 'Support from the people who built it'],
    includedLabel = 'In every plan',
    features = [
      { title: 'Set up in *one afternoon*', description: 'Paste a script tag or install the SDK. The first dashboard builds itself from the events you already send.', mark: 'underline' },
      { title: 'Answers in *under a second*', description: 'Queries run on a columnar store, kept warm for the questions your team asks most.', mark: 'circle' },
      { title: '*One definition* per metric', description: 'Revenue means the same thing in every chart, report and alert: each metric is defined once, in code.', mark: 'box' },
      { title: 'Reports that *say what moved*', description: 'Each Monday’s email leads with the three numbers that changed most since last week, and why.', mark: 'highlight' },
      { title: 'Live links, not *spreadsheet exports*', description: 'Share a link instead of a file: everyone sees today’s numbers, and nobody works from last month’s.', mark: 'strike-through' },
      { title: 'No *per-seat* pricing', description: 'Invite the whole company. Plans are priced by the events you send, never by the people who look.', mark: 'crossed-off' },
    ],
    accent = '#e0482a',
    seed = 11,
    className = '',
  }: FeaturesAnnotatedProps = $props();

  /** Text split at its phrase between asterisks. */
  const parts = (text: string) => text.split(/(\*[^*]+\*)/).map((p) => ({ mark: p.startsWith('*'), text: p.startsWith('*') ? p.slice(1, -1) : p }));

  /** Corrections are made in ink; emphasis in the accent. */
  const IN_INK: AnnotationType[] = ['box', 'strike-through', 'crossed-off'];

  // Each mark is drawn by its own scroll window, the same one every scrollfx
  // drawing uses: from its centre at 115% of the screen to the middle.
  const win = scrollWindow();
  const pen = (type: AnnotationType, seed: number, color: string | undefined) => ({ type, scroll: true, ...win, seed, color, strokeWidth: 1.6 });

  // A mark's svg goes in beside its words, inside the span around them, and is
  // sized to them: it moves with them, and is measured by their box.
  const MARK = 'relative whitespace-nowrap [&>svg]:size-full!';
  const HIGHLIGHT = 'relative whitespace-nowrap [&>svg]:size-full! [&>svg]:opacity-30 dark:[&>svg]:opacity-45';
</script>

<section class="mx-auto max-w-7xl px-6 py-28 sm:px-10 {className}">
  <div class="flex flex-wrap items-end justify-between gap-x-16 gap-y-12">
    <div class="max-w-2xl">
      <p class="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{eyebrow}</p>
      <h2 class="mt-6 font-serif text-[clamp(2.6rem,5vw,4.2rem)] leading-[1.02] tracking-[-0.03em]">
        {#each parts(heading) as p, i (i)}
          {#if p.mark}
            <span class={HIGHLIGHT}><span use:annotateAction={pen('highlight', seed, accent)}>{p.text}</span></span>
          {:else}
            <span>{p.text}</span>
          {/if}
        {/each}
      </h2>
      <p class="mt-6 max-w-lg text-pretty text-[17px] leading-relaxed text-muted-foreground">{description}</p>
    </div>
    {#if included.length}
      <div class="pl-6">
        <p class="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{includedLabel}</p>
        <!-- The list is bracketed on its left, in the margin, as it reaches the middle of the screen. -->
        <div class="relative mt-5 [&>svg]:size-full!">
          <ul use:annotateAction={{ ...pen('bracket', seed + 1, accent), brackets: 'left' }} class="space-y-2.5 text-[15px]">
            {#each included as item (item)}
              <li>{item}</li>
            {/each}
          </ul>
        </div>
      </div>
    {/if}
  </div>

  <div class="mt-20 grid gap-x-12 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
    {#each features as f, i (f.title)}
      <article class="border-t pt-6">
        <p class="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">No. {String(i + 1).padStart(2, '0')}</p>
        <h3 class="mt-5 text-balance font-serif text-[1.7rem] leading-[1.2] tracking-[-0.02em]">
          {#each parts(f.title) as p, j (j)}
            {#if p.mark}
              <span class={f.mark === 'highlight' ? HIGHLIGHT : MARK}><span use:annotateAction={pen(f.mark, seed + 2 + i, IN_INK.includes(f.mark) ? undefined : accent)}>{p.text}</span></span>
            {:else}
              <span>{p.text}</span>
            {/if}
          {/each}
        </h3>
        <p class="mt-4 text-pretty leading-relaxed text-muted-foreground">{f.description}</p>
      </article>
    {/each}
  </div>
</section>
