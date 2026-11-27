import { STRAPI_API_TOKEN, STRAPI_URL } from 'astro:env/server';
import type { BlogPost, Service, StrapiListResponse } from '../types/strapi';

/**
 * Strapi data layer. Content is fetched at build time (or on each request in dev).
 * Collections are sorted by creation date, newest first, which matches the
 * original template's collection-list order.
 */
const SORT = 'createdAt:desc';
const PAGE_SIZE = 100;

const cache = new Map<string, Promise<unknown[]>>();
let warned = false;

function isConfigured(): boolean {
  if (STRAPI_URL) return true;
  if (!warned) {
    console.warn('[strapi] STRAPI_URL is not set. CMS sections will render their empty state. See .env.example.');
    warned = true;
  }
  return false;
}

async function fetchAll<T>(endpoint: string, populate: string[]): Promise<T[]> {
  if (!isConfigured()) return [];
  const base = STRAPI_URL!.replace(/\/$/, '');
  const items: T[] = [];
  let page = 1;
  let pageCount = 1;
  do {
    const params = new URLSearchParams({
      sort: SORT,
      status: 'published',
      'pagination[page]': String(page),
      'pagination[pageSize]': String(PAGE_SIZE),
    });
    populate.forEach((field, i) => params.set(`populate[${i}]`, field));
    const url = `${base}/api/${endpoint}?${params}`;
    let res: Response;
    try {
      res = await fetch(url, {
        headers: STRAPI_API_TOKEN ? { Authorization: `Bearer ${STRAPI_API_TOKEN}` } : {},
      });
    } catch (error) {
      throw new Error(`[strapi] Could not reach ${base}. Is Strapi running? (${(error as Error).message})`);
    }
    if (!res.ok) {
      const hint =
        res.status === 401 || res.status === 403 ? ' Check STRAPI_API_TOKEN (read-only token required).' : '';
      throw new Error(`[strapi] GET /api/${endpoint} failed with ${res.status} ${res.statusText}.${hint}`);
    }
    const json = (await res.json()) as StrapiListResponse<T>;
    items.push(...json.data);
    pageCount = json.meta?.pagination?.pageCount ?? 1;
    page += 1;
  } while (page <= pageCount);
  return items;
}

function cached<T>(key: string, loader: () => Promise<T[]>): Promise<T[]> {
  if (!cache.has(key) || import.meta.env.DEV) cache.set(key, loader());
  return cache.get(key) as Promise<T[]>;
}

export function getServices(): Promise<Service[]> {
  return cached('services', () => fetchAll<Service>('services', ['icon', 'thumbnail', 'banner']));
}

export function getBlogPosts(): Promise<BlogPost[]> {
  return cached('blog-posts', () => fetchAll<BlogPost>('blog-posts', ['thumbnail', 'banner']));
}

export const serviceUrl = (slug: string) => `/service/${slug}`;
export const blogPostUrl = (slug: string) => `/blog-post/${slug}`;

/**
 * Resolves menu tokens such as "@service:0" or "@blog-post:1" to a detail page URL.
 * Regular hrefs are returned unchanged.
 */
export async function resolveHref(href: string): Promise<string> {
  const match = /^@(service|blog-post):(\d+)$/.exec(href);
  if (!match) return href;
  const index = Number(match[2]);
  if (match[1] === 'service') {
    const item = (await getServices())[index];
    return item ? serviceUrl(item.slug) : '/services';
  }
  const item = (await getBlogPosts())[index];
  return item ? blogPostUrl(item.slug) : '/blog';
}
