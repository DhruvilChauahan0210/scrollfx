import { codeToHtml } from 'shiki';

/** GitHub's colours are made for white and near-black. On the site's paper and ink these
    fall under 4.5:1, so they are taken a step darker, or lighter, in the same hue. */
const colorReplacements = {
  'github-light': { '#e36209': '#a5460a', '#d73a49': '#b3263a', '#22863a': '#1d6a30', '#6a737d': '#5b636c' },
  'github-dark': { '#6a737d': '#8b949e' },
};

/** Server-side highlighting, light and dark in one pass (see globals.css). */
export function highlight(code: string, lang: 'tsx' | 'vue' | 'svelte' | 'bash' = 'tsx') {
  return codeToHtml(code, { lang, themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: 'light', colorReplacements });
}
