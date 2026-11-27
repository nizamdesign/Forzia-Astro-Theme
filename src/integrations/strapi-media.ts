import type { AstroIntegration } from 'astro';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

interface Options {
  /** Base URL that Strapi media is served from (STRAPI_MEDIA_URL or STRAPI_URL). */
  mediaBase?: string;
  /** Public URL of the site, used to keep Open Graph image URLs absolute. */
  site?: string;
}

async function htmlFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return htmlFiles(path);
      return Promise.resolve(entry.name.endsWith('.html') ? [path] : []);
    }),
  );
  return nested.flat();
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Copies every Strapi media file referenced by the built pages into the build output
 * (`/uploads/...`) and rewrites the URLs. The deployed site then serves its own images and
 * no longer needs the CMS to be publicly reachable. Enable with STRAPI_MIRROR_MEDIA=true.
 */
export default function strapiMedia({ mediaBase, site }: Options): AstroIntegration {
  return {
    name: 'forzia:strapi-media',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        if (!mediaBase) return;
        const base = mediaBase.replace(/\/$/, '');
        const origin = site?.replace(/\/$/, '') ?? '';
        const outDir = fileURLToPath(dir);
        const pattern = new RegExp(`${escapeRegExp(base)}(/uploads/[^"'\\s,)]+)`, 'g');
        const downloaded = new Set<string>();

        for (const file of await htmlFiles(outDir)) {
          const html = await readFile(file, 'utf8');
          const paths = new Set([...html.matchAll(pattern)].map((m) => m[1]));
          if (!paths.size) continue;
          for (const path of paths) {
            if (downloaded.has(path)) continue;
            const res = await fetch(base + path);
            if (!res.ok) throw new Error(`[strapi-media] ${res.status} while downloading ${base + path}`);
            const target = join(outDir, decodeURIComponent(path));
            await mkdir(dirname(target), { recursive: true });
            await writeFile(target, Buffer.from(await res.arrayBuffer()));
            downloaded.add(path);
          }
          // Meta tags need absolute URLs (Open Graph), everything else uses root-relative paths.
          const rewritten = html
            .replace(new RegExp(`(content=")${escapeRegExp(base)}(/uploads/)`, 'g'), `$1${origin}$2`)
            .replace(pattern, '$1');
          await writeFile(file, rewritten);
        }
        logger.info(`Copied ${downloaded.size} Strapi media files into the build output.`);
      },
    },
  };
}
