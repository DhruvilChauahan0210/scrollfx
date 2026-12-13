<script setup lang="ts">
/**
 * plotted-chart — figures beside a chart a pen plots as you scroll: the area
 * under the curve is hatched in, stroke by stroke from left to right, the
 * curve is drawn over it in the accent colour, and the figures count up. The
 * chart is a chart-area: its axes ruled first, then the hatching, then the curve.
 *
 * Built on svg-scroll-draw (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 * Needs: vue 3, svg-scroll-draw, lib/plotter and the chart-area component (installed with it).
 * Styling: Tailwind CSS with shadcn-vue tokens. The heading takes one emphasised
 * word between asterisks, set in `font-serif`.
 *
 * The figures, the axis labels and a table of the series (for screen readers)
 * are in the server HTML. The drawing is made in the browser from `data`.
 * Reduced motion shows everything drawn.
 */
import { computed } from 'vue';
import { ScrollCounter } from 'svg-scroll-draw/vue';
import { scrollWindow } from '@/lib/plotter';
import ChartArea from './ChartArea.vue';

export interface Stat {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

export interface PlottedChartProps {
  eyebrow?: string;
  heading?: string;
  description?: string;
  /** The series, left to right. */
  data?: { label: string; value: number }[];
  stats?: Stat[];
  caption?: string;
  accent?: string;
  className?: string;
}

const props = withDefaults(defineProps<PlottedChartProps>(), {
  eyebrow: 'A year in numbers',
  heading: 'Growth, *plotted*.',
  description: 'Sample figures. Swap in your own series and the chart is drawn from them.',
  data: () => [
    { label: 'Jan', value: 1.2 }, { label: 'Feb', value: 1.5 }, { label: 'Mar', value: 1.9 }, { label: 'Apr', value: 1.7 },
    { label: 'May', value: 1.6 }, { label: 'Jun', value: 2.2 }, { label: 'Jul', value: 2.8 }, { label: 'Aug', value: 2.7 },
    { label: 'Sep', value: 3.4 }, { label: 'Oct', value: 3.6 }, { label: 'Nov', value: 4.2 }, { label: 'Dec', value: 4.6 },
  ],
  stats: () => [
    { value: 4.6, decimals: 1, suffix: 'M', label: 'Events a day, in December' },
    { value: 283, suffix: '%', label: 'Growth over the year' },
    { value: 38, suffix: ' ms', label: 'Median time to the dashboard' },
  ],
  caption: 'Fig. 1 — Events per day, millions',
  accent: '#e0482a',
  className: '',
});

const parts = computed(() => props.heading.split(/(\*[^*]+\*)/).map((p) => ({ em: p.startsWith('*'), text: p.startsWith('*') ? p.slice(1, -1) : p })));
</script>

<template>
  <section :class="['mx-auto max-w-7xl px-6 py-28 sm:px-10', className]">
    <div class="grid gap-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-20">
      <div>
        <p class="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{{ eyebrow }}</p>
        <h2 class="mt-6 font-serif text-[clamp(2.6rem,5vw,4.2rem)] leading-[0.98] tracking-[-0.03em]">
          <template v-for="(p, i) in parts" :key="i"><em v-if="p.em" class="italic">{{ p.text }}</em><span v-else>{{ p.text }}</span></template>
        </h2>
        <p class="mt-6 max-w-sm text-pretty leading-relaxed text-muted-foreground">{{ description }}</p>
        <dl class="mt-12 divide-y border-y">
          <div v-for="s in stats" :key="s.label" class="flex items-baseline justify-between gap-6 py-5">
            <dt class="max-w-[12rem] text-sm text-muted-foreground">{{ s.label }}</dt>
            <dd class="font-serif text-4xl tracking-[-0.02em] tabular-nums">
              {{ s.prefix }}<ScrollCounter :to="s.value" :decimals="s.decimals ?? 0" :trigger="scrollWindow()" />{{ s.suffix }}
            </dd>
          </div>
        </dl>
      </div>

      <figure class="self-end">
        <!-- Ruled, hatched in from left to right, then the curve over it in the accent, done as the chart reaches the middle of the screen. It scales with the page. -->
        <ChartArea :data="data" index="label" :accent="accent" :label="caption" height="clamp(11rem, 24vw, 19.5rem)" />
        <figcaption class="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{{ caption }}</figcaption>
      </figure>
    </div>
  </section>
</template>
