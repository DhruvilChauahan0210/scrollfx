<script setup lang="ts">
/**
 * pen-effect — a pen-drawn effect, playing as a loop or turned by the reader's
 * scroll. It has no background, takes the text colour for its ink, and stops
 * while it is off screen. Reduced motion shows one still moment.
 *
 * Built on svg-scroll-draw (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 * Needs: vue 3, svg-scroll-draw, lib/pen and lib/pen-play (installed with it).
 *
 *   <PenEffect :effect="koi" class="max-w-md" />
 *   <PenEffect :effect="gears" trigger="scroll" />
 */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { Effect } from '@/lib/pen';
import { play } from '@/lib/pen-play';

export interface PenEffectProps {
  effect: Effect;
  /** `loop`: plays by itself. `scroll`: one loop as it crosses the screen. */
  trigger?: 'loop' | 'scroll';
  /** Hold one moment instead, 0 to 1. */
  at?: number;
  /** The second pen's colour. The first takes the text colour. */
  accent?: string;
  /** 2 is twice as fast. */
  speed?: number;
  /** What it shows, for people who cannot see it. Empty when it is decoration. */
  label?: string;
}

const props = defineProps<PenEffectProps>();
/** Every moment drawn, 0 to 1. */
const emit = defineEmits<{ time: [t: number] }>();

const canvas = ref<HTMLCanvasElement | null>(null);
let stop: (() => void) | undefined;
const start = () => {
  stop?.();
  const { effect, trigger, at, accent, speed } = props;
  if (canvas.value) stop = play(canvas.value, effect, { trigger, at, accent, speed, onTime: (t) => emit('time', t) });
};
onMounted(start);
watch(() => [props.effect, props.trigger, props.at, props.accent, props.speed], start, { flush: 'post' });
onBeforeUnmount(() => stop?.());
</script>

<template>
  <canvas
    ref="canvas"
    :role="label === '' ? undefined : 'img'"
    :aria-label="label === '' ? undefined : (label ?? effect.title)"
    :aria-hidden="label === '' ? true : undefined"
    class="block w-full"
    :style="{ aspectRatio: effect.size.join(' / ') }"
  />
</template>
