'use strict';

/**
 * Seeds the Forzia demo content (Services + Blog Posts) into a Strapi instance.
 *
 *   npm run seed            # skips entries whose slug already exists
 *
 * - Uploads the images in data/seed/media to the Media Library (once per file).
 * - Creates and publishes every entry from data/seed/content.json, oldest first,
 *   so the site's "newest first" order matches the original template.
 * - Creates a read-only API token for the Astro frontend if none exists yet and
 *   prints it once. Put it in the Astro project's .env as STRAPI_API_TOKEN.
 *
 * Stop `npm run develop` before running this script when using SQLite.
 */

const fs = require('node:fs');
const path = require('node:path');
const { createStrapi, compileStrapi } = require('@strapi/strapi');

const SEED_DIR = path.join(__dirname, '..', 'data', 'seed');
const MEDIA_DIR = path.join(SEED_DIR, 'media');
const MIME = { '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' };
const TOKEN_NAME = 'Forzia Astro (read-only)';

async function uploadFile(strapi, cache, fileName) {
  if (cache.has(fileName)) return cache.get(fileName);
  const existing = await strapi.db.query('plugin::upload.file').findOne({ where: { name: fileName } });
  if (existing) {
    cache.set(fileName, existing.id);
    return existing.id;
  }
  const filepath = path.join(MEDIA_DIR, fileName);
  const [file] = await strapi
    .plugin('upload')
    .service('upload')
    .upload({
      data: { fileInfo: { name: fileName, alternativeText: '', caption: '' } },
      files: {
        filepath,
        originalFilename: fileName,
        mimetype: MIME[path.extname(fileName).toLowerCase()] || 'application/octet-stream',
        size: fs.statSync(filepath).size,
      },
    });
  cache.set(fileName, file.id);
  return file.id;
}

async function seedCollection(strapi, uid, items, mediaFields, cache) {
  for (const item of items) {
    const exists = await strapi.documents(uid).findFirst({ filters: { slug: item.slug } });
    if (exists) {
      strapi.log.info(`[seed] ${uid} "${item.slug}" already exists, skipping`);
      continue;
    }
    const data = { ...item };
    for (const field of mediaFields) {
      if (item[field]) data[field] = await uploadFile(strapi, cache, item[field]);
    }
    await strapi.documents(uid).create({ data, status: 'published' });
    strapi.log.info(`[seed] created ${uid} "${item.slug}"`);
  }
}

async function ensureReadOnlyToken(strapi) {
  const tokenService = strapi.service('admin::api-token');
  if (await tokenService.exists({ name: TOKEN_NAME })) return null;
  const token = await tokenService.create({
    name: TOKEN_NAME,
    description: 'Used by the Astro frontend to read Services and Blog Posts at build time.',
    type: 'read-only',
    lifespan: null,
  });
  return token.accessKey;
}

async function main() {
  const content = JSON.parse(fs.readFileSync(path.join(SEED_DIR, 'content.json'), 'utf8'));
  const appContext = await compileStrapi();
  const strapi = await createStrapi(appContext).load();
  strapi.log.level = 'info';
  try {
    const cache = new Map();
    await seedCollection(strapi, 'api::service.service', content.services, ['icon', 'thumbnail', 'banner'], cache);
    await seedCollection(strapi, 'api::blog-post.blog-post', content.blogPosts, ['thumbnail', 'banner'], cache);
    const accessKey = await ensureReadOnlyToken(strapi);
    if (accessKey) {
      console.log(`\nRead-only API token for the Astro frontend (shown once):\n\nSTRAPI_API_TOKEN=${accessKey}\n`);
    }
    console.log('Seed complete.');
  } finally {
    await strapi.destroy();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
