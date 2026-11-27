# Forzia CMS (Strapi 5)

Headless CMS for the Forzia Astro theme. It manages two collection types:

- **Service**: `title`, `slug`, `summary`, `icon`, `thumbnail`, `banner`, `content` (Blocks)
- **Blog Post**: `title`, `slug`, `summary`, `thumbnail`, `banner`, `authorName`,
  `publishDate`, `readingTime`, `content` (Blocks)

Schemas: `src/api/service/content-types/service/schema.json` and
`src/api/blog-post/content-types/blog-post/schema.json`.

## Setup

```bash
npm install
cp .env.example .env   # replace every "tobemodified" value with a random secret
npm run seed           # demo content + a read-only API token for the Astro site
npm run develop        # http://localhost:1337/admin
```

Stop `npm run develop` before running `npm run seed` when using SQLite. The seed skips entries
whose slug already exists, so it is safe to run again.

## Commands

| Command           | Action                                          |
| :---------------- | :---------------------------------------------- |
| `npm run develop` | Start Strapi with auto-reload (development)     |
| `npm run start`   | Start Strapi without auto-reload (production)   |
| `npm run build`   | Build the admin panel                           |
| `npm run seed`    | Import the Forzia demo Services and Blog Posts  |

## API access

The Astro site reads `/api/services` and `/api/blog-posts` with a **read-only API token**
(Settings → API Tokens). The Public role has no access, so content is not exposed without a token.

## MCP server

`config/server.ts` enables the Strapi MCP server at `/mcp` (set `MCP_ENABLED=false` to turn it
off). It authenticates with an **Admin token** (Settings → Admin Tokens) and only exposes what
that token's permissions allow. See the
[Strapi MCP server documentation](https://docs.strapi.io/cms/features/strapi-mcp-server).

## Media

SVG uploads are allowed in `config/plugins.ts` because the service icons are SVG files. For
production, use a cloud upload provider (S3, Cloudinary…) and PostgreSQL or MySQL. See the
[deployment documentation](https://docs.strapi.io/cms/deployment).
