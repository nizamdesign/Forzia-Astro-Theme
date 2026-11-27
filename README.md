# Forzia — Business Consulting Astro Theme

Forzia is a business consulting theme for agencies, consultants and startups. It is built with
[Astro](https://astro.build) and uses [Strapi 5](https://strapi.io) as a headless CMS for the
**Services** and **Blog** sections.

- 14 pages: Home One, Home Two, About, Services, Blog, Contact, Style guide, Instruction,
  Licenses, Changelog, 401 and 404
- Service and blog post detail pages generated from Strapi (`/service/[slug]`, `/blog-post/[slug]`)
- Scroll, hover and page-load animations, sliders, dropdown navigation and FAQ accordion
- Responsive desktop, tablet and mobile layouts
- SEO meta tags, Open Graph, canonical URLs and an XML sitemap
- Static output: deploy anywhere

## Requirements

- Node.js 22, 24 or 26 (LTS versions)
- npm 10+

## Quick start

```bash
# 1. Install the frontend and the CMS
npm install
npm run cms:install

# 2. Configure and seed the CMS
cp strapi/.env.example strapi/.env      # then replace every "tobemodified" value
npm run cms:seed                         # demo content + prints a read-only API token

# 3. Start the CMS (http://localhost:1337/admin), create your admin account
npm run cms:dev

# 4. Configure and start the site (http://localhost:4321)
cp .env.example .env                     # paste STRAPI_API_TOKEN from step 2
npm run dev
```

To generate a fresh secret for each value in `strapi/.env`:
`node -e "console.log(require('crypto').randomBytes(16).toString('base64'))"`.

## Commands

| Command               | Action                                                 |
| :-------------------- | :----------------------------------------------------- |
| `npm run dev`         | Start the Astro dev server at `localhost:4321`         |
| `npm run build`       | Build the static site to `./dist/` (reads from Strapi) |
| `npm run preview`     | Preview the production build                           |
| `npm run check`       | Type-check the project with `astro check`              |
| `npm run format`      | Format the code with Prettier                          |
| `npm run cms:install` | Install the Strapi project in `./strapi`               |
| `npm run cms:dev`     | Start Strapi in development mode                       |
| `npm run cms:seed`    | Import the demo Services and Blog Posts into Strapi    |

## Environment variables

| Variable               | Where   | Description                                                                 |
| :--------------------- | :------ | :-------------------------------------------------------------------------- |
| `SITE_URL`             | build   | Public URL of the site (canonical URLs, Open Graph, sitemap)                |
| `STRAPI_URL`           | build   | Strapi base URL, e.g. `http://localhost:1337` or `https://cms.example.com`  |
| `STRAPI_API_TOKEN`     | build   | Strapi **read-only** API token. Secret: never exposed to the browser        |
| `STRAPI_MEDIA_URL`     | build   | Optional public base URL for media (CDN). Defaults to `STRAPI_URL`          |
| `STRAPI_MIRROR_MEDIA`  | build   | `true` copies Strapi media into the build so the site hosts its own images  |
| `PUBLIC_FORM_ENDPOINT` | browser | URL that receives contact form `POST`s (Formspree, Basin, Getform, own API) |

Variables are validated with Astro's `astro:env` schema in `astro.config.mjs`.
If `STRAPI_URL` is not set the site still builds, and the CMS sections show the template's
"No items found." empty state.

## Project structure

```text
├── public/
│   ├── images/                 # Template images (kept with their responsive variants)
│   └── js/
│       ├── interactions.js     # Interactions engine: animations, sliders, navbar, dropdowns
│       ├── title-animation.js  # GSAP SplitText heading animation
│       └── vendor/             # jQuery, GSAP, ScrollTrigger, SplitText, WebFont loader
├── src/
│   ├── config/
│   │   ├── config.json         # Site name, SEO defaults, phone, footer credits, form messages
│   │   ├── menu.json           # Header navigation and footer links
│   │   └── social.json         # Social links
│   ├── layouts/BaseLayout.astro
│   ├── components/
│   │   ├── layout/             # Header, Footer
│   │   ├── seo/SeoMeta.astro
│   │   ├── shared/             # Sections used on several pages (CTA, marquee, blog section)
│   │   ├── cms/                # Strapi-driven cards, featured post, Blocks renderer
│   │   ├── common/             # Small UI pieces (social icons)
│   │   └── sections/<page>/    # Page sections
│   ├── integrations/strapi-media.ts  # Optional build step that copies Strapi media into dist
│   ├── lib/
│   │   ├── strapi.ts           # Strapi REST client (pagination, sorting, menu link tokens)
│   │   ├── media.ts            # Strapi media URLs and responsive srcset
│   │   └── utils.ts            # Current-link and date helpers
│   ├── pages/                  # Routes, including service/[slug] and blog-post/[slug]
│   ├── styles/                 # Template stylesheets
│   └── types/strapi.ts         # API response types
└── strapi/                     # Strapi 5 CMS project
    ├── src/api/service/        # "Service" collection type
    ├── src/api/blog-post/      # "Blog Post" collection type
    ├── data/seed/              # Demo content (content.json + media)
    └── scripts/seed.js
```

## CMS content model

Both collection types use Draft & Publish. Only published entries appear on the site. Lists
show the **newest entries first** (by creation date), like the original template.

**Service** (`/api/services`)

| Field       | Type               | Used for                                    |
| :---------- | :----------------- | :------------------------------------------ |
| `title`     | Text               | Card title, detail page heading, page title |
| `slug`      | UID (title)        | `/service/[slug]`                           |
| `summary`   | Long text          | Card description, meta description          |
| `icon`      | Media (SVG)        | Card icon                                   |
| `thumbnail` | Media              | Card image                                  |
| `banner`    | Media              | Detail page hero image, Open Graph image    |
| `content`   | Rich text (Blocks) | Detail page body                            |

**Blog Post** (`/api/blog-posts`)

| Field         | Type               | Used for                                    |
| :------------ | :----------------- | :------------------------------------------ |
| `title`       | Text               | Card title, detail page heading, page title |
| `slug`        | UID (title)        | `/blog-post/[slug]`                         |
| `summary`     | Long text          | Featured post text on the Blog page         |
| `thumbnail`   | Media              | Card and featured image                     |
| `banner`      | Media              | Detail page hero image, Open Graph image    |
| `authorName`  | Text               | Detail page "Author"                        |
| `publishDate` | Date               | Detail page "Published"                     |
| `readingTime` | Text               | Detail page "Reading Time" (e.g. `04 min`)  |
| `content`     | Rich text (Blocks) | Detail page body                            |

Where the content appears:

| Page       | Content                                                              |
| :--------- | :------------------------------------------------------------------- |
| Home One   | All services                                                         |
| Home Two   | First six services (the accordion has six positions), posts 2–4      |
| About      | Posts 2–4 (the newest post is featured on the Blog page)             |
| Services   | All services (grid on desktop, slider on mobile)                     |
| Blog       | Newest post as "Featured blog", the rest in the grid / mobile slider |
| Navigation | "Service Details" / "Blog Details" link to the newest entries        |

The navigation detail links are configured in `src/config/menu.json` with tokens such as
`@service:0` (newest service) or `@blog-post:1` (second newest post).

## Publishing content changes

The site is static: content is read from Strapi at build time. After publishing in Strapi,
rebuild the site. To automate it, add a Strapi webhook (Settings → Webhooks) on
`entry.publish`, `entry.unpublish` and `entry.delete` that calls your host's build hook
(Netlify, Vercel, Cloudflare Pages…).

## Deployment

The build output in `dist/` is a static site that any static host can serve.

- **Strapi hosted publicly** (recommended): set `STRAPI_URL`, `STRAPI_API_TOKEN` and `SITE_URL`
  in your host's environment variables and let it run `npm run build`.
- **Strapi not publicly reachable** (local or private CMS): build on your machine with
  `STRAPI_MIRROR_MEDIA=true`, so the images are copied into `dist/`, then upload `dist/` to
  your host (for example with `vercel deploy --prebuilt`, `netlify deploy` or a static branch).

## Strapi MCP server

The Strapi MCP server is enabled in `strapi/config/server.ts` (`mcp.enabled`, or
`MCP_ENABLED=false` to turn it off). It exposes tools to list, create, update, publish and
delete Services and Blog Posts, and to manage Media Library metadata, to MCP clients.

1. In the Strapi admin, create an **Admin token** (Settings → Admin Tokens) with only the
   permissions the client needs.
2. Add the server to your MCP client. It uses the Streamable HTTP transport:

   ```json
   {
     "mcpServers": {
       "strapi": {
         "type": "streamable-http",
         "url": "http://localhost:1337/mcp",
         "headers": { "Authorization": "Bearer YOUR_ADMIN_TOKEN" }
       }
     }
   }
   ```

The MCP server cannot change content types or upload new files. Use the Content-Type Builder
and the Media Library for those. See the
[Strapi MCP server documentation](https://docs.strapi.io/cms/features/strapi-mcp-server).

## Contact form

The form keeps the template's design and its success and error messages. Set
`PUBLIC_FORM_ENDPOINT` to any service that accepts `multipart/form-data` `POST` requests and
returns a 2xx status. Fields: `name`, `Email`, `Phone`, `Text-Field`. Without an endpoint, the
form shows its error message.

## Customisation

- **Site settings and SEO:** `src/config/config.json`. Per-page titles and descriptions are
  set on `<BaseLayout>` in each page.
- **Navigation and footer links:** `src/config/menu.json` and `src/config/social.json`.
- **Styles:** `src/styles/forzia.webflow.css`. The design tokens (colours, fonts, spacing) are
  the CSS custom properties at the top of the file.
- **Animations:** `public/js/interactions.js` runs the scroll, hover and load interactions. Each page
  passes its original `wfPage` id to `BaseLayout`, because the interactions are scoped by page.
  Keep the attributes such as `page-scroll-2`, `list-scroll` and `heading-title-2` on elements
  you want to animate. The heading animation is in `public/js/title-animation.js`.

## Notes

- **401 page:** a static site cannot check passwords. The page is the design for a protected
  page. Use your host's password protection for real access control.
- **SVG uploads:** Strapi blocks SVG uploads by default. The theme allows them in
  `strapi/config/plugins.ts` because the service icons are SVG files. Only upload SVGs you trust.
- **Deploying Strapi:** use PostgreSQL or MySQL and a cloud upload provider (S3, Cloudinary…) in
  production. See the [Strapi deployment docs](https://docs.strapi.io/cms/deployment).

## Credits

Design by [Glimix Studio](https://glimix.studio/). Images from Freepik, Pexels and Lummi, font
[Geist](https://fonts.google.com/specimen/Geist), icons from Hugeicons. See the Licenses page.
