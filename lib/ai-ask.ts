/** The part of the copied message that says what the person wants. The page and the button both know it, so it is on its own. */
export const ASK = 'What I want: ';
export const NO_WISH = 'show it to me running, exactly as it is. Then ask me where it should go and what to change.';

export const DEFAULT_ACCENT = '#e0482a';

/** The message with the reader's own wish and their second pen in it. */
export const withWish = (prompt: string, wish: string, accent: string) =>
  prompt.replace(ASK + NO_WISH, () => ASK + (wish.trim() || NO_WISH)).replace(`const accent = '${DEFAULT_ACCENT}'`, () => `const accent = '${accent}'`);
