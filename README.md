# scrollfx

**A folio of generative sections for React, Vue and Svelte, plotted stroke by stroke as the reader scrolls.**

<a href="https://scrollfx-ui.vercel.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/hero-dark.jpg" />
    <img src="docs/hero-light.jpg" alt="The scrollfx hero: the headline 'Pages, plotted as you read.' beside a round flow field of 589 ink strokes with a vermilion curl, printed on a sheet." />
  </picture>
</a>

<p align="center"><b><a href="https://scrollfx-ui.vercel.app">See it live →</a></b></p>

Every section carries a line drawing made the way a pen plotter makes one: a flow field of several hundred
strokes, a contour map, a wireframe globe, hatching under a chart. As the reader arrives, a pen inks it in.
Add a section with the shadcn CLI and it takes on your theme: the blocks use only shadcn/ui's tokens
(`bg-background`, `bg-card`, `text-muted-foreground`, `border-border`), plus one accent colour you pass in.

<p align="center">
  <img src="docs/plotting.gif" width="420" alt="The flow field being plotted stroke by stroke, top to bottom, the counter running from 0 to 589 strokes." />
</p>

```bash
npx shadcn@latest add https://scrollfx-ui.vercel.app/r/hero-flow-field.json
```

The drawing runs on [svg-scroll-draw](https://github.com/DhruvilChauahan0210/ink-scroll), a scroll animation
library with no dependencies. The CLI installs it, and `lib/plotter.ts`, the generators every block draws with.
The navbar's morphing icons are [svg-scroll-draw-icons](https://www.npmjs.com/package/svg-scroll-draw-icons), Lucide's
icons on the same library; the CLI installs that too for the blocks that use it.

**Vue 3 and Svelte 5 too.** Every section has a Vue and a Svelte version, installed with the shadcn-vue and
shadcn-svelte CLIs:

```bash
npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/hero-flow-field.json
npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/hero-flow-field.json
```

### By name, and with an agent

Tell the CLI once where scrollfx is, in your project's `components.json`:

```json
"registries": {
  "@scrollfx": "https://scrollfx-ui.vercel.app/r/{name}.json"
}
```

For Vue the address is `https://scrollfx-ui.vercel.app/r/vue/{name}.json`. Then everything has a short name, and can be searched:

```bash
npx shadcn@latest add "@scrollfx/pricing-plotted"
npx shadcn@latest search "@scrollfx" -q chart
npx shadcn-vue@latest add "@scrollfx/pricing-plotted"
```

(Keep the quotes: PowerShell drops a bare `@scrollfx`.)

shadcn's MCP server reads the same entry, so a coding agent can search scrollfx and add from it:

```bash
npx shadcn@latest mcp init --client claude        # or cursor, vscode, codex, opencode
npx shadcn-vue@latest mcp init --client claude    # in a Vue project
```

Restart the agent, then ask: "add the pricing section from @scrollfx". shadcn-svelte has neither names nor an MCP
server, so in Svelte use the full address, and give your agent [llms.txt](https://scrollfx-ui.vercel.app/llms.txt).

## Effects

<a href="https://scrollfx-ui.vercel.app/effects"><img src="docs/effects.webp" width="100%" alt="Five moving pen drawings: a steam train crossing a viaduct, two koi circling, an owl looking about, three gears turning and a jellyfish swimming." /></a>

49 small drawings that move, made of nothing but lines: a whale, a gear train, a candle in a draught.
[See them all](https://scrollfx-ui.vercel.app/effects); each has [a page of its own](https://scrollfx-ui.vercel.app/effects/koi), where you can
also save it as a GIF, a video or a picture. Ten explain how the thing works as you scroll, [the four-stroke engine](https://scrollfx-ui.vercel.app/effects/piston) among them.
Each is one file of 20 to 120 lines, drawn on a canvas: no video, no background, sharp at any size, in your page's own
text colour and one accent.

```bash
npx shadcn@latest add https://scrollfx-ui.vercel.app/r/fx-koi.json
```

```tsx
import { PenEffect } from '@/components/scrollfx/pen-effect';
import { koi } from '@/components/scrollfx/fx/koi';

<PenEffect effect={koi} />                    // loops, and rests while it is off screen
<PenEffect effect={koi} trigger="scroll" />   // the reader turns it
```

Vue and Svelte: `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/fx-koi.json`,
`npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/fx-koi.json`.

**Using an AI chat?** Every drawing has a *Copy for AI* button: it copies the whole drawing as one web page, with how to use and
change it, ready to paste. Agents can start from [llms.txt](https://scrollfx-ui.vercel.app/llms.txt).

**Want one that isn't there?** The `pen-draw` skill teaches Claude, or another coding agent, to draw with the same pen.
It draws, looks at the picture, fixes it, and checks that the loop joins. It needs Node 22.13 and the Chrome or Edge you
already have.

```bash
npx skills add DhruvilChauahan0210/scrollfx --skill pen-draw
```

Then ask: `/pen-draw a sewing machine, stitching`. [The whole skill](skills/pen-draw/SKILL.md) is one page.

## Plates

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://scrollfx-ui.vercel.app/blocks/logos-plotted"><img src="docs/plates/logos-plotted.jpg" alt="Plotted logo cloud" /></a>
      <br /><sub><b>Pl. II · Plotted logo cloud</b></sub>
    </td>
    <td width="50%" valign="top">
      <a href="https://scrollfx-ui.vercel.app/blocks/hatch-highlight"><img src="docs/plates/hatch-highlight.jpg" alt="Hatched highlight" /></a>
      <br /><sub><b>Pl. III · Hatched highlight</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://scrollfx-ui.vercel.app/blocks/plotted-chart"><img src="docs/plates/plotted-chart.jpg" alt="Plotted chart" /></a>
      <br /><sub><b>Pl. IV · Plotted chart</b></sub>
    </td>
    <td width="50%" valign="top">
      <a href="https://scrollfx-ui.vercel.app/blocks/feature-plates"><img src="docs/plates/feature-plates.jpg" alt="Feature plates" /></a>
      <br /><sub><b>Pl. V · Feature plates</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://scrollfx-ui.vercel.app/blocks/bento-plotted"><img src="docs/plates/bento-plotted.jpg" alt="Plotted bento grid" /></a>
      <br /><sub><b>Pl. VI · Plotted bento grid</b></sub>
    </td>
    <td width="50%" valign="top">
      <a href="https://scrollfx-ui.vercel.app/blocks/steps-route"><img src="docs/plates/steps-route.jpg" alt="Steps on a route" /></a>
      <br /><sub><b>Pl. VII · Steps on a route</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://scrollfx-ui.vercel.app/blocks/stats-plotted"><img src="docs/plates/stats-plotted.jpg" alt="Plotted stats" /></a>
      <br /><sub><b>Pl. VIII · Plotted stats</b></sub>
    </td>
    <td width="50%" valign="top">
      <a href="https://scrollfx-ui.vercel.app/blocks/changelog-plotted"><img src="docs/plates/changelog-plotted.jpg" alt="Plotted changelog" /></a>
      <br /><sub><b>Pl. IX · Plotted changelog</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://scrollfx-ui.vercel.app/blocks/pricing-plotted"><img src="docs/plates/pricing-plotted.jpg" alt="Plotted pricing" /></a>
      <br /><sub><b>Pl. X · Plotted pricing</b></sub>
    </td>
    <td width="50%" valign="top">
      <a href="https://scrollfx-ui.vercel.app/blocks/testimonials-plotted"><img src="docs/plates/testimonials-plotted.jpg" alt="Plotted testimonials" /></a>
      <br /><sub><b>Pl. XI · Plotted testimonials</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://scrollfx-ui.vercel.app/blocks/team-plotted"><img src="docs/plates/team-plotted.jpg" alt="Team with fingerprints" /></a>
      <br /><sub><b>Pl. XII · Team with fingerprints</b></sub>
    </td>
    <td width="50%" valign="top">
      <a href="https://scrollfx-ui.vercel.app/blocks/faq-plotted"><img src="docs/plates/faq-plotted.jpg" alt="Plotted FAQ" /></a>
      <br /><sub><b>Pl. XIII · Plotted FAQ</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://scrollfx-ui.vercel.app/blocks/newsletter-plotted"><img src="docs/plates/newsletter-plotted.jpg" alt="Starburst sign-up" /></a>
      <br /><sub><b>Pl. XIV · Starburst sign-up</b></sub>
    </td>
    <td width="50%" valign="top">
      <a href="https://scrollfx-ui.vercel.app/blocks/cta-harmonograph"><img src="docs/plates/cta-harmonograph.jpg" alt="Harmonograph call to action" /></a>
      <br /><sub><b>Pl. XV · Harmonograph call to action</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://scrollfx-ui.vercel.app/blocks/features-annotated"><img src="docs/plates/features-annotated.jpg" alt="Annotated features" /></a>
      <br /><sub><b>Pl. XVI · Annotated features</b></sub>
    </td>
    <td width="50%" valign="top">
      <a href="https://scrollfx-ui.vercel.app/blocks/navbar-morph"><img src="docs/plates/navbar-morph.jpg" alt="Navbar with morphing icons" /></a>
      <br /><sub><b>Pl. XVII · Navbar with morphing icons</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://scrollfx-ui.vercel.app/blocks/footer-plotted"><img src="docs/plates/footer-plotted.jpg" alt="Plotted footer" /></a>
      <br /><sub><b>Pl. XVIII · Plotted footer</b></sub>
    </td>
  </tr>
</table>

| Plate | Block | What the pen draws | React | Vue | Svelte |
|---|---|---|---|---|---|
| I | **[Hero, flow field](https://scrollfx-ui.vercel.app/blocks/hero-flow-field)** | A round flow field, plotted top to bottom on arrival, with a live stroke count. | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/hero-flow-field.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/hero-flow-field.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/hero-flow-field.json` |
| II | **[Plotted logo cloud](https://scrollfx-ui.vercel.app/blocks/logos-plotted)** | Two rules drawn across the page, ink then accent, and a simple mark beside each name, plotted line by line. | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/logos-plotted.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/logos-plotted.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/logos-plotted.json` |
| III | **[Hatched highlight](https://scrollfx-ui.vercel.app/blocks/hatch-highlight)** | Diagonal hatching over the key phrases of a statement, as they are read. | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/hatch-highlight.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/hatch-highlight.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/hatch-highlight.json` |
| IV | **[Plotted chart](https://scrollfx-ui.vercel.app/blocks/plotted-chart)** | The area under a curve, hatched in from left to right, and the curve over it; the figures count up. | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/plotted-chart.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/plotted-chart.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/plotted-chart.json` |
| V | **[Feature plates](https://scrollfx-ui.vercel.app/blocks/feature-plates)** | A topographic map, a wireframe globe and a tunnel of turning squares, one per feature. | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/feature-plates.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/feature-plates.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/feature-plates.json` |
| VI | **[Plotted bento grid](https://scrollfx-ui.vercel.app/blocks/bento-plotted)** | A card each: a moiré of two ring sets, a Lissajous knot, a rosette, ridgelines and a globe. | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/bento-plotted.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/bento-plotted.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/bento-plotted.json` |
| VII | **[Steps on a route](https://scrollfx-ui.vercel.app/blocks/steps-route)** | Numbered stops a pen rings in turn, joined by a wandering line that ends on a cross. | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/steps-route.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/steps-route.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/steps-route.json` |
| VIII | **[Plotted stats](https://scrollfx-ui.vercel.app/blocks/stats-plotted)** | A gauge under each figure, ticked clockwise, with an accent band out to its share; the figures count up. | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/stats-plotted.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/stats-plotted.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/stats-plotted.json` |
| IX | **[Plotted changelog](https://scrollfx-ui.vercel.app/blocks/changelog-plotted)** | A rail that inks down as you read, and a rosette per release, seeded from its version. | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/changelog-plotted.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/changelog-plotted.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/changelog-plotted.json` |
| X | **[Plotted pricing](https://scrollfx-ui.vercel.app/blocks/pricing-plotted)** | Marks that grow denser with the plan, and a frame the pen goes round twice. Prices count up. | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/pricing-plotted.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/pricing-plotted.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/pricing-plotted.json` |
| XI | **[Plotted testimonials](https://scrollfx-ui.vercel.app/blocks/testimonials-plotted)** | Quotes on sheets, each stamped with a spiral seeded from the person's name, wound from the rim inward. | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/testimonials-plotted.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/testimonials-plotted.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/testimonials-plotted.json` |
| XII | **[Team with fingerprints](https://scrollfx-ui.vercel.app/blocks/team-plotted)** | People on sheets, each over a fingerprint seeded from their name, drawn ring by ring from the core outward. | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/team-plotted.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/team-plotted.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/team-plotted.json` |
| XIII | **[Plotted FAQ](https://scrollfx-ui.vercel.app/blocks/faq-plotted)** | Questions that open in place, beside a Lissajous knot the pen traces four times over. | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/faq-plotted.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/faq-plotted.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/faq-plotted.json` |
| XIV | **[Starburst sign-up](https://scrollfx-ui.vercel.app/blocks/newsletter-plotted)** | A plain HTML sign-up form beside a starburst the pen sweeps round clockwise, ray by ray. | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/newsletter-plotted.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/newsletter-plotted.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/newsletter-plotted.json` |
| XV | **[Harmonograph call to action](https://scrollfx-ui.vercel.app/blocks/cta-harmonograph)** | One unbroken line, the trace of two pendulums, spiralling in beside the closing call to action. | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/cta-harmonograph.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/cta-harmonograph.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/cta-harmonograph.json` |
| XVI | **[Annotated features](https://scrollfx-ui.vercel.app/blocks/features-annotated)** | Hand-drawn marks on the words that matter, each inked as it reaches the middle of the screen: an underline, a circle, a box, a highlight, a strike-through, a cross and a bracket ([svg-scroll-draw/annotate](https://www.npmjs.com/package/svg-scroll-draw), 2.34+). | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/features-annotated.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/features-annotated.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/features-annotated.json` |
| XVII | **[Navbar with morphing icons](https://scrollfx-ui.vercel.app/blocks/navbar-morph)** | A mark beside the name and a rule under the bar, plotted on arrival; menu ↔ x, sun ↔ moon and chevron-down ↔ chevron-up morph as the menu, the theme and the dropdown change ([svg-scroll-draw-icons](https://www.npmjs.com/package/svg-scroll-draw-icons), 0.2+). | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/navbar-morph.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/navbar-morph.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/navbar-morph.json` |
| XVIII | **[Plotted footer](https://scrollfx-ui.vercel.app/blocks/footer-plotted)** | A horizon of ridgelines plotted back to front, hidden lines removed, above the link columns. | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/footer-plotted.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/footer-plotted.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/footer-plotted.json` |

## Components — charts

Smaller pieces than the plates, to set inside your own pages. The site shows them as a set of engineering drawings,
[scrollfx-ui.vercel.app/components](https://scrollfx-ui.vercel.app/components): each component is a sheet, plotted
live, with its props called out round it, its variants as details in the margin (click one and the pen draws it
again), a schedule of its props, its parts list and a title block with the install line.
Each takes its data as props (series from a `config`, as shadcn's chart does), keeps its labels and a data table for
screen readers in the server HTML, and is inked in pen by pen as it scrolls in: the axes, then the hatching, then the
lines in the accent, the last pen lifting as it reaches the middle of the screen. `trigger="view"` plays it once as it
comes into view instead, over `duration` ms. Every chart ships in React, Vue 3 and Svelte 5, with the same props
(camelCase in all three), the same variants and the same drawing, stroke for stroke.

| Component | Variants | React | Vue | Svelte |
|---|---|---|---|---|
| **[Line chart](https://scrollfx-ui.vercel.app/components/chart-line)** | single, multi-series, stepped (`curve`, `markers`) | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/chart-line.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/chart-line.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/chart-line.json` |
| **[Area chart](https://scrollfx-ui.vercel.app/components/chart-area)** | single, stacked (`stacked`); each band its own hatch | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/chart-area.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/chart-area.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/chart-area.json` |
| **[Bar chart](https://scrollfx-ui.vercel.app/components/chart-bar)** | vertical, horizontal, grouped, stacked (`orientation`, `stacked`) | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/chart-bar.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/chart-bar.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/chart-bar.json` |
| **[Pie chart](https://scrollfx-ui.vercel.app/components/chart-pie)** | pie, donut (`variant`); wedges shaded by hatching | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/chart-pie.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/chart-pie.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/chart-pie.json` |
| **[Radar chart](https://scrollfx-ui.vercel.app/components/chart-radar)** | one or more series, polygon or round grid (`grid`) | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/chart-radar.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/chart-radar.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/chart-radar.json` |
| **[Scatter chart](https://scrollfx-ui.vercel.app/components/chart-scatter)** | groups as marker shapes, optional trend line (`group`, `trend`) | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/chart-scatter.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/chart-scatter.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/chart-scatter.json` |
| **[Sparkline](https://scrollfx-ui.vercel.app/components/sparkline)** | line or hatched area, end dot (`variant`, `dot`) | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/sparkline.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/sparkline.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/sparkline.json` |

```tsx
import { ChartBar } from '@/components/scrollfx/chart-bar';

<ChartBar
  data={[{ quarter: 'Q1', new: 120, returning: 210 }, { quarter: 'Q2', new: 180, returning: 240 }]}
  index="quarter"
  config={{ new: { label: 'New' }, returning: { label: 'Returning' } }}
  stacked
/>
```

```vue
<script setup lang="ts">
import ChartBar from '@/components/scrollfx/ChartBar.vue';
</script>

<template>
  <ChartBar
    :data="[{ quarter: 'Q1', new: 120, returning: 210 }, { quarter: 'Q2', new: 180, returning: 240 }]"
    index="quarter"
    :config="{ new: { label: 'New' }, returning: { label: 'Returning' } }"
    stacked
  />
</template>
```

The CLI adds the component to `components/scrollfx/`, with `lib/chart-core.ts` (scales, ticks, curves, hatching and
when each pen works, the same file in all three frameworks), the framework's own parts beside it (`lib/chart.ts`
for React, `lib/chart-vue.ts` for Vue, `$lib/chart-parts.svelte` for Svelte: the pens, the labels, the key and the
data table) and `lib/plotter.ts`. Svelte components land in `$lib/components/scrollfx/`. In SvelteKit 3, `$lib` is `#lib`;
the CLI writes the one your `components.json` names.

## Components — ink

Smaller pieces than the plates, for any page: marks a pen makes on and around your own content. Each takes
`accent` (and most `color`, ink by default), `strokeWidth`, `seed`, and `trigger`: `scroll` (the default,
finishing as it reaches the middle of the screen) or `view` (played once as it comes into view). Variants are a
`variant` prop. Every ink piece ships in React, Vue 3 and Svelte 5, with the same props (camelCase in all three),
the same variants and the same drawing, stroke for stroke.

| Component | Variants | React | Vue | Svelte |
|---|---|---|---|---|
| **Ink highlight** — a mark on words in running text, one per line when they wrap | `underline` `double-underline` `circle` `box` `strike` `hatch-fill` | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/ink-highlight.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/ink-highlight.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/ink-highlight.json` |
| **Ink divider** — a rule drawn across the page | `straight` `wavy` `sketchy` `dotted` `with-label` | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/ink-divider.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/ink-divider.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/ink-divider.json` |
| **Ink frame** — a border drawn round any children | `rect` `rounded` `double` `corner-marks` | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/ink-frame.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/ink-frame.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/ink-frame.json` |
| **Ink progress** — a value plotted as it is reached | `bar` `ring` `gauge` | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/ink-progress.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/ink-progress.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/ink-progress.json` |
| **Ink stamp** — a plotted stamp round a word or two | `circle` `rectangle` `seal` | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/ink-stamp.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/ink-stamp.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/ink-stamp.json` |
| **Ink signature** — a name written stroke by stroke in Hershey's script, or your own paths | name, or `paths` | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/ink-signature.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/ink-signature.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/ink-signature.json` |
| **Ink arrow** — a hand-drawn arrow pointing at something | `straight` `curved` `looped` | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/ink-arrow.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/ink-arrow.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/ink-arrow.json` |
| **Ink annotation** — a note handwritten in the margin as you scroll (svg-scroll-draw/write, 2.31+), then a pointer to what it is about | `pointer`: `arrow` `bracket` `circle` `underline` `none`; `side`; `font`: `script` `roman` `italic` | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/ink-annotation.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/ink-annotation.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/ink-annotation.json` |
| **Ink route** — a route plotted on a small map sheet as you scroll: a pen, plane or pin rides it, turned to its direction, and each stop is written beside it as the marker passes (svg-scroll-draw/follow, 2.32+) | `marker`: `pen` `plane` `pin` or your own; `stops`; `path` or `seed` | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/ink-route.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/ink-route.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/ink-route.json` |
| **Ink morph** — a plotted icon that morphs into another as you scroll (svg-scroll-draw/morph, 2.32+), or into any path | `from` `to`: `menu→close` `play→pause` `circle→check` `sun→moon` `plus→minus`, or path data; `pen`; `trigger` | `npx shadcn@latest add https://scrollfx-ui.vercel.app/r/ink-morph.json` | `npx shadcn-vue@latest add https://scrollfx-ui.vercel.app/r/vue/ink-morph.json` | `npx shadcn-svelte@latest add https://scrollfx-ui.vercel.app/r/svelte/ink-morph.json` |

```vue
<script setup lang="ts">
import InkHighlight from '@/components/scrollfx/InkHighlight.vue';
</script>

<template>
  <p>Most sections <InkHighlight variant="circle">sit still</InkHighlight>.</p>
</template>
```

The CLI puts each in `components/scrollfx/` and installs `lib/ink-core.ts` (the strokes each piece draws, the pen
that draws them and Hershey's script, the same file in all three frameworks), the framework's own part beside it
(`lib/ink.ts` for React, `lib/ink-vue.ts` for Vue: the pen's hooks or directives; Svelte uses `$lib/ink-core.ts`'s
actions as they are) and `lib/plotter.ts`. Svelte components land in `$lib/components/scrollfx/`.

## What every block does

- **Takes props.** Copy, data, plans, releases, people, the seed and the accent colour are props with defaults. The
  sign-up form posts to the URL you pass, or hands the address to your own function; it sends nothing itself.
- **Stays put.** Drawings come from fixed seeds, so a page draws the same thing on every visit. Browsers may
  differ by a stroke or two (engines round `Math.sin` differently, and a flow field magnifies it). Drawings are
  generated in the browser, so a few hundred strokes never bloat the server HTML; the text is in the server HTML.
- **Finishes where it is read.** Every scroll-drawn picture draws as it rises and finishes as it reaches the
  middle of the screen: not before, not after. `scrollWindow()` in `lib/plotter.ts` solves the trigger for it,
  and `npm run check` measures it on desktop and on a phone.
- **Respects reduced motion.** With `prefers-reduced-motion`, every drawing is shown finished.
- **Is checked in a real browser.** `npm run check` serves the production build, scrolls every block in
  Chromium, and fails on any console error, any hydration warning, or a drawing that never finishes.

## Develop

```bash
npm install
npm run dev     # http://localhost:4400
npm run build   # the shadcn registry (public/r) and the site
npm run build:static  # the same site as plain files in out/, for the backup copy on Cloudflare Pages
npm run check   # every block and every component sheet, scrolled in Chromium, and every drawing's page
npm run check:effects # every pen-drawn effect round its loop, and its player in the three frameworks
npm run check:vue     # every Vue block and component (each variant), compiled and scrolled in Chromium
npm run check:svelte  # every Svelte block and component, the same way
npm run effects:images  # the picture each drawing's page shares, public/og/<id>.png, for the drawings that changed
npm run readme:images  # the README's screenshots and GIF, from the live site (needs ffmpeg)
```

An effect is one file, `registry/fx/<id>.ts`, named in `registry/fx/index.ts` in the order the drawings hang on
`/effects`, and described in `lib/effects-about.ts`: what it shows, where it fits and three drawings near it, for its
own page, `/effects/<id>`, and for anybody searching the registry. The drawings people look up by name also have a
longer page, written in `lib/effects-more.ts`: how the real thing works, step by step, and the questions about it. `npm run effects:images` draws the picture that page
shares. `npm run registry` writes the rest: its `fx-<id>` item in `registry.json`, the three frameworks' install files,
and the copies of `lib/pen.ts` and four drawings in `skills/pen-draw/`. The skill is how to draw one.

A block is a file in `registry/blocks/`, an entry in `registry.json`, a line in `registry/previews.ts`, and the part of
a page it is in `scripts/describe.mjs`, which gives every item its `categories` and the `docs` line the CLI prints; its
Vue and Svelte versions are `registry/vue/<name>.vue` and `registry/svelte/<name>.svelte`, published to `public/r/vue/`
and `public/r/svelte/` by `npm run registry`.
Generators live in `lib/plotter.ts`, published as the `plotter` registry item that every block depends on.

A component is a file in `registry/ui/` (a `registry:ui` item in `registry.json`, installed to
`components/scrollfx/<name>.tsx`), its examples in `registry/examples/<name>.tsx` (listed in
`registry/examples/index.ts`), a family library such as `lib/chart.ts` if it shares one, and its drawing sheet in
`registry/sheets/<name>.ts` (listed in `registry/sheets/index.ts`): the callouts and dimensions drawn round it, each
naming a prop and anchored to a fraction of a box in the drawing, and which examples are its details. Its sheet,
on `/components` with all the others and on its own at `/components/<name>`, is built from those: the first
example drawn large, every example as a detail, the usage of each, the props schedule read from its `<Name>Props`
interface, the parts list from `registry.json`, and its source.

A component's Vue and Svelte versions are `registry/vue/<name>.vue` and `registry/svelte/<name>.svelte`, with the
same props, defaults and drawing as the React one. What a family shares belongs to no framework where it can:
`lib/<family>-core.ts` (`lib/chart-core.ts`), which `lib/<family>.ts` re-exports for React; each framework's own
helpers sit in `registry/vue/lib/<family>-*` and `registry/svelte/lib/<family>-*` (`chart-vue.ts`,
`chart-parts.svelte`). `npm run registry` publishes them, with the components, to `public/r/vue/` and
`public/r/svelte/`. The variants the Vue and Svelte checks mount, and the usage the sheet shows in each framework,
are in `registry/framework-examples/<name>.json`: `{ "variants": [{ "name": "default", "props": {} }, …] }`, a
variant named as its React example, its props as JSON (`"text"` fills the default slot or `children`; a variant
with `"trigger": "view"` is checked for finishing on arrival). Each sheet lets the reader pick React, Vue or Svelte
for its install line, usage, source and parts list.

## From the same maker

- [svg-scroll-draw](https://svg-scroll-draw.vercel.app): the scroll animation library that draws every plate here.
- [Human Ink](https://human-ink-ui.vercel.app): hand-drawn circles, arrows and notes for any page, with a skill for coding agents.

## License

MIT. Use the blocks in any project, commercial included.
