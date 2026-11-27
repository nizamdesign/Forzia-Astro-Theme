import { STRAPI_MEDIA_URL, STRAPI_URL } from 'astro:env/server';
import type { StrapiMedia } from '../types/strapi';

const PLACEHOLDER = '/images/placeholder.svg';

/** Absolute URL for a Strapi media path (local uploads are relative, cloud providers are absolute). */
export function mediaUrl(path: string | undefined | null): string {
  if (!path) return PLACEHOLDER;
  if (/^https?:\/\//.test(path)) return path;
  const base = (STRAPI_MEDIA_URL || STRAPI_URL || '').replace(/\/$/, '');
  return `${base}${path}`;
}

/** `src` and `srcset` for a Strapi image, using the responsive formats Strapi generates. */
export function imageAttrs(media: StrapiMedia | null | undefined): { src: string; srcset?: string } {
  if (!media) return { src: PLACEHOLDER };
  const src = mediaUrl(media.url);
  if (media.mime === 'image/svg+xml' || !media.formats || !media.width) return { src };
  const candidates = Object.values(media.formats)
    .filter((f): f is NonNullable<typeof f> => Boolean(f && f.width && f.width < media.width!))
    .sort((a, b) => a.width - b.width)
    .map((f) => `${mediaUrl(f.url)} ${f.width}w`);
  candidates.push(`${src} ${media.width}w`);
  return { src, srcset: candidates.join(', ') };
}
