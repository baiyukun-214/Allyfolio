export const postSlug = (id: string) => id.replace(/^(zh|de)\//, '');

/** English slug → German slug when a translated post does not share the same slug. */
const BLOG_SLUG_DE: Record<string, string> = {
  'why-accessibility-overlays-dont-work': 'warum-overlays-nicht-funktionieren',
};
const BLOG_SLUG_EN: Record<string, string> = Object.fromEntries(
  Object.entries(BLOG_SLUG_DE).map(([en, de]) => [de, en]),
);

export function postsAreTranslations(idA: string, idB: string): boolean {
  const a = postSlug(idA), b = postSlug(idB);
  return a === b || BLOG_SLUG_DE[a] === b || BLOG_SLUG_EN[a] === b;
}
