<script setup lang="ts">
/**
 * ink-morph — an icon plotted in pen strokes that morphs into another as the
 * reader scrolls: a menu into a close, a play into a pause, a circle into a
 * check, a sun into a moon, or your own path data. svg-scroll-draw/morph's
 * scrollMorph carries the strokes from one shape to the next, finishing
 * exactly as the icon reaches the middle of the screen; the plotter's hand
 * gives every line its slight wobble.
 *
 * Built on svg-scroll-draw (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 * Needs: vue 3, svg-scroll-draw 2.32 or later, lib/plotter, lib/icon-paths and lib/morph-core (installed with it).
 * Styling: Tailwind CSS; the ink is `currentColor`.
 *
 * The icon is in the server HTML as its first shape (an `<svg role="img">`
 * with its `label`; with `decorative`, beside text that says it, no role and
 * hidden from screen readers); the morph runs in the browser. Reduced motion
 * shows the last shape.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { iconLabel, morphIcon, plotIcon } from '@/lib/morph-core';

export interface InkMorphProps {
  /**
   * The icon it starts as: a name (`menu` `close` `play` `pause` `circle`
   * `check` `sun` `moon` `plus` `minus`), path data starting with a moveto, or
   * a pair or chain of names: `menu→close`, `play→pause→play`.
   */
  from?: string;
  /** What it morphs into, then into: a name, path data, or a list of them to go through in turn. Leave it out when `from` is a pair. */
  to?: string | string[];
  /** The icon's width and height, in px. */
  size?: number;
  /** Which pen draws it: the `ink`, or the `accent` (the vermilion one). */
  pen?: 'ink' | 'accent';
  /** The ink's colour. */
  color?: string;
  /** The accent pen's colour. */
  accent?: string;
  /** The pen's width, in px at `size`. */
  strokeWidth?: number;
  /** `scroll`: morphs as it rises, done at mid-screen. `view`: played once as it comes into view. */
  trigger?: 'scroll' | 'view';
  /** With `view`, how long each step takes, in ms. */
  duration?: number;
  /** Shapes the pen's wobble: the same seed, the same hand. */
  seed?: number;
  /** How unsteady the hand is: 0 draws it ruled, 1 is a plotter's, 2 a tired one's. */
  wobble?: number;
  /** The size of the square your own path data is drawn on (24 for the built-in icons). */
  grid?: number;
  /** What a screen reader says it is; by default, the icons' names (`menu to close`). */
  label?: string;
  /** An ornament beside text that says what it is: no image role, and hidden from screen readers. */
  decorative?: boolean;
  className?: string;
}

const props = withDefaults(defineProps<InkMorphProps>(), {
  from: 'menu→close',
  size: 96,
  pen: 'ink',
  color: 'currentColor',
  accent: '#e0482a',
  strokeWidth: 2.5,
  trigger: 'scroll',
  duration: 1400,
  seed: 1,
  wobble: 1,
  grid: 24,
  decorative: false,
  className: '',
});

const svg = ref<SVGSVGElement | null>(null);
const options = computed(() => ({ from: props.from, to: props.to, grid: props.grid, seed: props.seed, wobble: props.wobble, trigger: props.trigger, duration: props.duration }));

// Plotted on the server as well, so the first paint is the first icon.
const first = computed(() => plotIcon(options.value).steps[0] ?? '');
const name = computed(() => props.label ?? iconLabel(props.from, props.to));

// The pen morphs it in the browser; it starts again only if the options changed.
let drawn: ReturnType<typeof morphIcon> | null = null;
onMounted(() => { drawn = morphIcon(svg.value!, options.value); });
watch(options, (o) => drawn?.update(o));
onBeforeUnmount(() => { drawn?.destroy(); drawn = null; });
</script>

<template>
  <svg
    ref="svg"
    data-slot="icon"
    :data-ink="trigger"
    data-ink-morph=""
    :role="decorative ? undefined : 'img'"
    :aria-label="decorative ? undefined : name"
    :aria-hidden="decorative ? 'true' : undefined"
    :width="size"
    :height="size"
    :viewBox="`0 0 ${grid} ${grid}`"
    :class="`block shrink-0 overflow-visible ${className}`"
    fill="none"
    :stroke="pen === 'accent' ? accent : color"
    :stroke-width="(strokeWidth * grid) / size"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path :d="first" />
  </svg>
</template>
