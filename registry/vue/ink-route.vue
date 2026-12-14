<script setup lang="ts">
/**
 * ink-route — a route plotted on a small map sheet as you scroll: a marker (a
 * pen, a plane, a pin, or your own) travels a hand-drawn line, turned to its
 * direction and drawing it as it goes, and each stop's name is written beside
 * the line, in a Hershey single-stroke font, as the marker passes it. The
 * marker rides svg-scroll-draw/follow's scrollFollow; the names are written
 * by scrollWrite.
 *
 * Built on svg-scroll-draw (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 * Needs: vue 3, svg-scroll-draw 2.32 or later, lib/plotter and lib/route-core (installed with it).
 * Styling: Tailwind CSS with shadcn/ui tokens. The sheet fills its container
 * up to `width` px; the names and the marker keep a readable size on a phone.
 *
 * The stops are in the server HTML as a list, readable by screen readers; the
 * route, the marker and the written names are made in the browser and hidden
 * from assistive tech. Reduced motion shows the finished route, the marker at
 * its end.
 */
import { computed, onBeforeUnmount, onMounted, ref, useSlots, watch } from 'vue';
import 'svg-scroll-draw/no-flash.css';
import { plotRoute, routeSheet, routeStops, wanderingRoute, type RouteOptions } from '@/lib/route-core';

export interface RouteStop {
  label: string;
  /** How far along the route it is, 0 to 1. Without it, the stops are spread evenly, the first at the start and the last at the end. */
  at?: number;
}

export interface InkRouteProps {
  /** The stops: a name, and where it is along the route (0 to 1). Without `at`, they are spread evenly. */
  stops?: RouteStop[];
  /** The route as SVG path data in the `width` × `height` box. Left out, a wandering route is made from `seed`. */
  path?: string;
  /** Shapes the generated route and the sheet's hills. */
  seed?: number;
  /** What travels the route: a `pen`, a `plane` or a `pin`. A slot replaces it with your own. */
  marker?: 'pen' | 'plane' | 'pin';
  /** Which pen plots the route: the `accent` or the `ink`. */
  pen?: 'ink' | 'accent';
  /** The ink's colour (the names, and the route when `pen` is `ink`). */
  color?: string;
  /** The accent pen's colour. */
  accent?: string;
  /** The route's line, in px. */
  strokeWidth?: number;
  /** Turn the marker to the route's direction. Default: a plane does, a pen and a pin hold their angle. */
  rotate?: boolean;
  /** Degrees added to the marker's turn. */
  angle?: number;
  /** The point of the marker that rides the route, as a share of its box: [0, 0] its top left, [1, 1] its bottom right. */
  anchor?: [number, number];
  /** The sheet's drawing size: the route's box, in px. It is also the widest the sheet grows. */
  width?: number;
  height?: number;
  /** The names' size on a full-width sheet, in px to the em. */
  size?: number;
  /** Draw the map: neatline, graticule and hills. */
  map?: boolean;
  /** What the route is, for screen readers: the list of stops is labelled with it. */
  label?: string;
  /** `scroll`: plotted as it rises, the marker reaching the end at mid-screen. `view`: played once as it comes into view. */
  trigger?: 'scroll' | 'view';
  /** With `view`, how long the route takes, in ms. */
  duration?: number;
  className?: string;
}

const props = withDefaults(defineProps<InkRouteProps>(), {
  stops: () => [{ label: 'Lisbon' }, { label: 'Madrid' }, { label: 'Lyon' }, { label: 'Vienna' }],
  seed: 1,
  marker: 'pen',
  pen: 'accent',
  color: 'currentColor',
  accent: '#e0482a',
  strokeWidth: 2.4,
  rotate: undefined,
  width: 1000,
  height: 560,
  size: 22,
  map: true,
  label: 'Route',
  trigger: 'scroll',
  duration: 4200,
  className: '',
});

const slots = useSlots();
const host = ref<HTMLElement | null>(null);

const d = computed(() => props.path ?? wanderingRoute({ seed: props.seed, width: props.width, height: props.height }));
const sheet = computed(() => (props.map ? routeSheet({ seed: props.seed, width: props.width, height: props.height }) : null));
const listed = computed(() => routeStops(props.stops));
const penColor = computed(() => (props.pen === 'accent' ? props.accent : props.color));

const options = computed((): RouteOptions => ({
  stops: props.stops, marker: slots.default ? 'custom' : props.marker, rotate: props.rotate, angle: props.angle, anchor: props.anchor,
  penColor: penColor.value, inkColor: props.color, strokeWidth: props.strokeWidth, size: props.size,
  width: props.width, height: props.height, trigger: props.trigger, duration: props.duration,
}));

// The pen lays the route out and rides it in the browser; it starts again only if the options changed.
let drawn: ReturnType<typeof plotRoute> | null = null;
onMounted(() => { drawn = plotRoute(host.value!, options.value); });
watch(options, (o) => drawn?.update(o));
onBeforeUnmount(() => { drawn?.destroy(); drawn = null; });
</script>

<template>
  <div
    ref="host"
    data-ink-group=""
    data-slot="route"
    :class="`relative w-full ${className}`"
    :style="{ aspectRatio: `${width} / ${height}`, maxWidth: `${width}px` }"
  >
    <svg
      :viewBox="`0 0 ${width} ${height}`"
      aria-hidden="true"
      :data-ink="trigger"
      class="absolute inset-0 size-full overflow-visible"
      fill="none"
      :stroke="color"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <g v-if="sheet" data-slot="map">
        <path :d="sheet.hills" stroke-opacity="0.22" vector-effect="non-scaling-stroke" stroke-width="1" />
        <path :d="sheet.grid" stroke-opacity="0.28" vector-effect="non-scaling-stroke" stroke-width="1" />
        <path :d="sheet.ticks" stroke-opacity="0.5" vector-effect="non-scaling-stroke" stroke-width="1" />
        <path :d="sheet.rules" stroke-opacity="0.6" vector-effect="non-scaling-stroke" stroke-width="1" />
      </g>
      <g data-scroll-draw-pending="">
        <path data-slot="path" :d="d" :stroke="penColor" :stroke-width="strokeWidth" />
      </g>
      <g data-slot="stops" />
    </svg>
    <div data-slot="marker" aria-hidden="true" class="pointer-events-none absolute left-0 top-0 w-max opacity-0"><slot /></div>
    <div data-slot="labels" aria-hidden="true" class="pointer-events-none absolute inset-0" />
    <ol :aria-label="label" class="sr-only">
      <li v-for="(s, i) in listed" :key="i">{{ s.label }}</li>
    </ol>
  </div>
</template>
