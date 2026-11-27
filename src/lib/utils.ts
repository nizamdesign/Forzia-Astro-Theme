/** Normalises a pathname so "/about/" and "/about" compare equal. */
export function normalizePath(path: string): string {
  const clean = path
    .split(/[?#]/)[0]
    .replace(/\/index\.html$/, '/')
    .replace(/\.html$/, '');
  return clean.length > 1 ? clean.replace(/\/$/, '') : '/';
}

/** True when `href` points at the current page (used for Webflow's `w--current` state). */
export function isCurrent(href: string, pathname: string): boolean {
  if (!href.startsWith('/')) return false;
  return normalizePath(href) === normalizePath(pathname);
}

/** "2026-11-13" → "November 13, 2026" (same format as the original template). */
export function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(value),
  );
}
