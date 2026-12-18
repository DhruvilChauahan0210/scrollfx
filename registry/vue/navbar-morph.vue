<script setup lang="ts">
/**
 * navbar-morph — a site header whose icons morph instead of swapping: on a
 * phone the menu icon turns into a close as the menu opens, the theme
 * toggle's sun turns into a moon, and a dropdown's chevron turns over as it
 * opens. The icons are Lucide's, from svg-scroll-draw-icons' morph pairs
 * (menu ↔ x, sun ↔ moon, chevron-down ↔ chevron-up): at rest each is Lucide's
 * own SVG, and in between a pen moves its strokes. The mark beside the name
 * and the rule under the bar are plotted as the header arrives.
 *
 * Built on svg-scroll-draw (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 * Needs: vue 3.5, svg-scroll-draw, svg-scroll-draw-icons 0.2 or later,
 * lib/plotter and the ink-divider component (installed with it).
 * Styling: Tailwind CSS with shadcn-vue tokens. The name is set in `font-serif`.
 *
 * Buttons say what they do: the menu and the dropdown carry `aria-expanded`
 * and `aria-controls`, the theme toggle `aria-pressed`, the icon-only ones a
 * label. Escape closes what is open and puts focus back on its button; a click
 * outside the dropdown, or tabbing out of it, closes it too, and a link closes
 * the menu it is in. The links are plain anchors in the server HTML. It sits
 * on the page's own background and scrolls away with it: to keep it on screen,
 * pass `class-name="sticky top-0 bg-background"`. Reduced motion morphs at once
 * and shows the mark and the rule drawn.
 *
 * The theme: `v-model:dark`, or leave it out and the toggle follows the `dark`
 * class on <html> and flips it, as shadcn-vue's class strategy does.
 */
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { ScrollDraw } from 'svg-scroll-draw/vue';
import 'svg-scroll-draw/no-flash.css';
import { ChevronDown, Menu, Sun } from 'svg-scroll-draw-icons/vue/morph';
import { logoMark, staggerFor, type MarkKind, type Stroke } from '@/lib/plotter';
import InkDivider from './InkDivider.vue';

export interface NavLink {
  label: string;
  href: string;
  /** A line under the label, in a dropdown. */
  description?: string;
}

/** A link, or with `items` a dropdown of links. */
export interface NavItem {
  label: string;
  href?: string;
  items?: NavLink[];
}

export interface NavbarMorphProps {
  brand?: string;
  brandHref?: string;
  /** The mark plotted beside the name. */
  mark?: MarkKind;
  links?: NavItem[];
  signIn?: NavLink | null;
  cta?: NavLink | null;
  /** Show the theme toggle. */
  themeToggle?: boolean;
  /** Dark theme on or off (`v-model:dark`). Leave it out and the toggle follows the `dark` class on <html>. */
  dark?: boolean;
  accent?: string;
  seed?: number;
  className?: string;
}

const props = withDefaults(defineProps<NavbarMorphProps>(), {
  brand: 'Acme',
  brandHref: '#',
  mark: 'rings',
  links: () => [
    {
      label: 'Product',
      items: [
        { label: 'Dashboards', href: '#', description: 'The shape of your data at a glance.' },
        { label: 'Reports', href: '#', description: 'What changed, in your inbox each Monday.' },
        { label: 'Alerts', href: '#', description: 'A message the moment a number moves.' },
      ],
    },
    { label: 'Pricing', href: '#' },
    { label: 'Docs', href: '#' },
    { label: 'Changelog', href: '#' },
  ],
  signIn: () => ({ label: 'Sign in', href: '#' }),
  cta: () => ({ label: 'Start free', href: '#' }),
  themeToggle: true,
  dark: undefined,
  accent: '#e0482a',
  seed: 5,
  className: '',
});
const emit = defineEmits<{ 'update:dark': [dark: boolean] }>();

const LINK = 'font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground';
const ICON_BUTTON = 'inline-flex size-10 items-center justify-center rounded-full transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';
const id = useId();

// The name's mark, plotted once as the header arrives, its outer line in the accent.
const strokes = ref<Stroke[] | null>(null);
onMounted(() => {
  strokes.value = logoMark(props.mark, 28, props.seed);
});

// The dropdown that is open, by its place in `links` (one at a time).
const openItem = ref<number | null>(null);
const itemEl = (i: number) => document.getElementById(`${id}-item-${i}`);
const closeItem = (focus = false) => {
  const i = openItem.value;
  openItem.value = null;
  if (focus && i !== null) (itemEl(i)?.querySelector('button') as HTMLButtonElement | null)?.focus();
};
const outside = (e: PointerEvent) => {
  if (openItem.value !== null && !itemEl(openItem.value)?.contains(e.target as Node)) closeItem();
};
watch(openItem, (i) => (i === null ? document.removeEventListener('pointerdown', outside) : document.addEventListener('pointerdown', outside)));
const onItemBlur = (i: number, e: FocusEvent) => {
  if (openItem.value === i && !itemEl(i)?.contains(e.relatedTarget as Node)) closeItem();
};

// The phone's menu.
const open = ref(false);
const menuButton = ref<HTMLButtonElement | null>(null);
const onKeydown = (e: KeyboardEvent) => {
  if (e.key !== 'Escape') return;
  if (openItem.value !== null) closeItem(true);
  else if (open.value) { open.value = false; menuButton.value?.focus(); }
};

// The theme. Uncontrolled, the toggle reads it from <html> once it is in the
// browser (and keeps up with anything else that changes it), so the icon is
// drawn in the state the page is in, with no morph on load.
const own = ref<boolean | null>(null);
let watcher: MutationObserver | undefined;
onMounted(() => {
  if (props.dark !== undefined) return;
  const root = document.documentElement;
  const read = () => (own.value = root.classList.contains('dark'));
  read();
  watcher = new MutationObserver(read);
  watcher.observe(root, { attributes: true, attributeFilter: ['class'] });
});
onBeforeUnmount(() => {
  watcher?.disconnect();
  document.removeEventListener('pointerdown', outside);
});
const isDark = computed(() => props.dark ?? own.value);
const toggleTheme = () => {
  const next = !isDark.value;
  emit('update:dark', next);
  if (props.dark === undefined) document.documentElement.classList.toggle('dark', next);
};
</script>

<template>
  <header :class="['relative z-30', className]" @keydown="onKeydown">
    <div class="mx-auto max-w-7xl px-6 sm:px-10">
      <div class="flex h-16 items-center gap-10">
        <a :href="brandHref" class="flex items-center gap-2.5">
          <span class="relative size-7 shrink-0">
            <ScrollDraw v-if="strokes" autoplay :duration="700" :stagger="staggerFor(strokes.length, 1.4)" easing="ease-out" class="absolute inset-0" aria-hidden="true">
              <svg viewBox="0 0 28 28" class="size-full" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
                <path v-for="(s, i) in strokes" :key="i" :d="s.d" v-bind="i === 0 ? { stroke: accent } : {}" />
              </svg>
            </ScrollDraw>
          </span>
          <span class="font-serif text-2xl tracking-[-0.02em]">{{ brand }}</span>
        </a>

        <nav aria-label="Main" class="hidden md:block">
          <ul class="flex items-center gap-8">
            <template v-for="(item, i) in links" :key="item.label">
              <!-- A dropdown: the chevron turns over as it opens. -->
              <li v-if="item.items" :id="`${id}-item-${i}`" class="relative" @focusout="onItemBlur(i, $event)">
                <button type="button" :aria-expanded="openItem === i" :aria-controls="`${id}-panel-${i}`" :class="['inline-flex items-center gap-1.5 py-2', LINK, openItem === i ? 'text-foreground' : '']" @click="openItem = openItem === i ? null : i">
                  {{ item.label }}
                  <ChevronDown morph-to="chevron-up" :active="openItem === i" class="size-3.5" :stroke-width="1.75" />
                </button>
                <div :id="`${id}-panel-${i}`" :hidden="openItem !== i" class="absolute left-0 top-full z-50 mt-3 w-80 rounded-[3px] border bg-card p-2 shadow-[0_18px_40px_-20px_rgba(40,30,10,.35)]">
                  <ul>
                    <li v-for="l in item.items" :key="l.label">
                      <a :href="l.href" class="block rounded-[2px] px-4 py-3 transition-colors hover:bg-accent" @click="closeItem()">
                        <span class="block font-serif text-lg tracking-[-0.01em]">{{ l.label }}</span>
                        <span v-if="l.description" class="mt-0.5 block text-sm text-muted-foreground">{{ l.description }}</span>
                      </a>
                    </li>
                  </ul>
                </div>
              </li>
              <li v-else>
                <a :href="item.href" :class="['py-2', LINK]">{{ item.label }}</a>
              </li>
            </template>
          </ul>
        </nav>

        <div class="ml-auto flex items-center gap-2">
          <!-- The theme toggle: the sun turns into a moon. -->
          <button v-if="themeToggle" type="button" aria-label="Dark theme" :aria-pressed="!!isDark" :class="ICON_BUTTON" @click="toggleTheme">
            <span v-if="isDark === null" class="size-[18px]" />
            <Sun v-else morph-to="moon" :active="isDark" class="size-[18px]" :stroke-width="1.5" />
          </button>
          <a v-if="signIn" :href="signIn.href" :class="['hidden px-3 py-2 md:inline-block', LINK]">{{ signIn.label }}</a>
          <a v-if="cta" :href="cta.href" class="hidden h-10 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-transform hover:-translate-y-px md:inline-flex">{{ cta.label }}</a>
          <!-- The phone's menu: the three bars turn into a close as it opens. -->
          <button ref="menuButton" type="button" aria-label="Menu" :aria-expanded="open" :aria-controls="`${id}-menu`" :class="[ICON_BUTTON, 'md:hidden']" @click="open = !open">
            <Menu morph-to="x" :active="open" class="size-5" :stroke-width="1.5" />
          </button>
        </div>
      </div>
      <!-- The rule under the bar: ruled twice, ink then accent, as the header arrives. -->
      <InkDivider variant="sketchy" trigger="view" :duration="1400" :seed="seed" :accent="accent" />
    </div>

    <div :id="`${id}-menu`" :hidden="!open" class="md:hidden">
      <nav aria-label="Main" class="mx-auto max-w-7xl px-6 pb-8 pt-2 sm:px-10">
        <ul>
          <li v-for="item in links" :key="item.label" class="border-b">
            <template v-if="item.items">
              <p class="pt-5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{{ item.label }}</p>
              <ul class="pb-3 pt-1">
                <li v-for="l in item.items" :key="l.label">
                  <a :href="l.href" class="block py-2 font-serif text-2xl tracking-[-0.02em]" @click="open = false">{{ l.label }}</a>
                </li>
              </ul>
            </template>
            <a v-else :href="item.href" class="block py-4 font-serif text-2xl tracking-[-0.02em]" @click="open = false">{{ item.label }}</a>
          </li>
        </ul>
        <div class="mt-8 flex items-center gap-3">
          <a v-if="cta" :href="cta.href" class="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-foreground px-6 text-[15px] font-medium text-background" @click="open = false">{{ cta.label }}</a>
          <a v-if="signIn" :href="signIn.href" class="inline-flex h-12 flex-1 items-center justify-center rounded-full border px-6 text-[15px] font-medium" @click="open = false">{{ signIn.label }}</a>
        </div>
      </nav>
    </div>
  </header>
</template>
