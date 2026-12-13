<script setup lang="ts">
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
 * Needs: vue 3, svg-scroll-draw, lib/plotter and the ink-progress component (installed with it).
 * Styling: Tailwind CSS with shadcn-vue tokens. The heading takes one emphasised
 * word between asterisks, set in `font-serif`.
 *
 * The default figures are placeholders: pass your own. The figures are in the
 * server HTML (each counter renders its final number); the gauges are drawn in
 * the browser, each finishing as it reaches the middle of the screen, and each
 * is seeded from its label. Reduced motion shows the final figures and the
 * gauges drawn.
 */
import { computed } from 'vue';
import { ScrollCounter } from 'svg-scroll-draw/vue';
import { scrollWindow, seedOf } from '@/lib/plotter';
import InkProgress from './InkProgress.vue';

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

const props = withDefaults(defineProps<StatsPlottedProps>(), {
  eyebrow: 'In numbers',
  heading: 'The figures, *plotted*.',
  description: 'Placeholder figures: replace them with your own before you ship.',
  figures: () => [
    { value: 120, suffix: '+', label: 'Sample figure: teams on board', share: 0.6 },
    { value: 99.9, decimals: 1, suffix: '%', label: 'Sample figure: uptime', share: 0.999 },
    { value: 4.8, decimals: 1, suffix: '/5', label: 'Sample figure: average rating', share: 0.96 },
    { value: 36, suffix: ' h', label: 'Sample figure: hours saved a month', share: 0.45 },
  ],
  caption: 'Fig. — Sample figures, not measurements',
  accent: '#e0482a',
  className: '',
});

const parts = computed(() => props.heading.split(/(\*[^*]+\*)/).map((p) => ({ em: p.startsWith('*'), text: p.startsWith('*') ? p.slice(1, -1) : p })));
</script>

<template>
  <section :class="['mx-auto max-w-7xl px-6 py-28 sm:px-10', className]">
    <div class="max-w-2xl">
      <p class="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{{ eyebrow }}</p>
      <h2 class="mt-6 font-serif text-[clamp(2.6rem,5vw,4.2rem)] leading-[0.98] tracking-[-0.03em]">
        <template v-for="(p, i) in parts" :key="i"><em v-if="p.em" class="italic">{{ p.text }}</em><span v-else>{{ p.text }}</span></template>
      </h2>
      <p v-if="description" class="mt-6 max-w-lg text-pretty text-[17px] leading-relaxed text-muted-foreground">{{ description }}</p>
    </div>

    <ul class="mt-16 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
      <li v-for="s in figures" :key="s.label" class="border-t pt-8">
        <!-- Ticked clockwise as the figure arrives, then the band out to its share and the needle; seeded from its label. -->
        <div class="size-28">
          <InkProgress variant="gauge" :value="s.share ?? 0.7" :max="1" :show-value="false" :size="112" :stroke-width="1" :seed="seedOf(s.label)" :accent="accent" decorative />
        </div>
        <p class="mt-8 font-serif text-6xl tracking-[-0.03em] tabular-nums">
          {{ s.prefix }}<ScrollCounter :to="s.value" :decimals="s.decimals ?? 0" :trigger="scrollWindow()" />{{ s.suffix }}
        </p>
        <p class="mt-3 max-w-[16rem] text-pretty text-[15px] leading-relaxed text-muted-foreground">{{ s.label }}</p>
      </li>
    </ul>
    <p v-if="caption" class="mt-14 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{{ caption }}</p>
  </section>
</template>
