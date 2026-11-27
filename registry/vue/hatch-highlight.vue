<script setup lang="ts">
/**
 * hatch-highlight — a large statement whose key phrases a pen hatches over as
 * they are read: diagonal strokes plotted one after another, the way you would
 * mark up a proof. Each phrase is an ink-highlight, hatch-fill.
 *
 * Built on svg-scroll-draw (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 * Needs: vue 3 and the ink-highlight component (installed with it).
 * Styling: Tailwind CSS with shadcn-vue tokens. The statement is set in `font-serif`.
 *
 * Mark a phrase with asterisks: `Most sections *sit still*.` Each mark is
 * measured and hatched to fit, and again when the layout changes. The words
 * are plain text throughout. Reduced motion shows the hatching drawn.
 */
import { computed } from 'vue';
import InkHighlight from './InkHighlight.vue';

export interface HatchHighlightProps {
  eyebrow?: string;
  /** The statement. Phrases between asterisks get hatched. */
  text?: string;
  /** The hatching's colour. */
  accent?: string;
  className?: string;
}

const props = withDefaults(defineProps<HatchHighlightProps>(), {
  eyebrow: 'In short',
  text: 'Most sections *sit still*. These are *drawn in* as you read, every line plotted by a pen that keeps pace *with the reader*.',
  accent: '#e0482a',
  className: '',
});

const parts = computed(() => props.text.split(/(\*[^*]+\*)/).map((p) => ({ mark: p.startsWith('*'), text: p.startsWith('*') ? p.slice(1, -1) : p })));
</script>

<template>
  <section :class="['mx-auto max-w-5xl px-6 py-32 sm:px-10', className]">
    <p class="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{{ eyebrow }}</p>
    <div class="mt-10 text-balance font-serif text-[clamp(2.2rem,4.8vw,4.4rem)] leading-[1.12] tracking-[-0.025em]">
      <template v-for="(p, i) in parts" :key="i">
        <!-- Hatched as the phrase rises, the last stroke landing as it reaches the middle of the screen. Kept on one line. -->
        <InkHighlight v-if="p.mark" variant="hatch-fill" :accent="accent" class-name="whitespace-nowrap">{{ p.text }}</InkHighlight>
        <span v-else>{{ p.text }}</span>
      </template>
    </div>
  </section>
</template>
