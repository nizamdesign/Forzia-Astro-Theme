// @ts-check
import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';
import strapiMedia from './src/integrations/strapi-media';

const { SITE_URL, STRAPI_URL, STRAPI_MEDIA_URL, STRAPI_MIRROR_MEDIA } = loadEnv(
  process.env.NODE_ENV ?? 'production',
  process.cwd(),
  '',
);
const site = SITE_URL || 'https://forzia.example.com';

// https://astro.build/config
export default defineConfig({
  site,
  trailingSlash: 'ignore',
  build: {
    // Always emit the bundled stylesheet as an external /_astro/*.css file.
    inlineStylesheets: 'never',
  },
  integrations: [
    sitemap({
      // Utility pages are excluded from the sitemap.
      filter: (page) => !/\/(401|404|style-guide|instruction)\/?$/.test(page),
    }),
    // Optional: copy Strapi media into the build so the static site hosts its own images.
    strapiMedia({ mediaBase: STRAPI_MIRROR_MEDIA === 'true' ? STRAPI_MEDIA_URL || STRAPI_URL : undefined, site }),
  ],
  env: {
    schema: {
      SITE_URL: envField.string({ context: 'server', access: 'public', optional: true }),
      STRAPI_URL: envField.string({ context: 'server', access: 'public', optional: true }),
      STRAPI_MEDIA_URL: envField.string({ context: 'server', access: 'public', optional: true }),
      STRAPI_API_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      STRAPI_MIRROR_MEDIA: envField.boolean({ context: 'server', access: 'public', optional: true, default: false }),
      PUBLIC_FORM_ENDPOINT: envField.string({ context: 'client', access: 'public', optional: true }),
    },
  },
});
