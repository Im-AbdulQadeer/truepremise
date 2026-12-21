# True Premise: International News

Homepage for **truepremise.tech**, built with React 19, Vite 7 and Tailwind CSS 4.

```bash
npm install
npm run dev      # local development
npm run build    # production build -> dist/ (one HTML file per page, robots.txt, 404.html)
npm run preview  # preview the build
```

## Structure

- `src/data.ts`: 14 categories (World, Politics, Business, Economy, Technology, Science, Health, Environment, Security, Defence, Society, Culture, Sports, Others), regions and market data. There are no built-in stories: every article comes from the publishing API
- `src/components/`: Header, Ticker, Hero, Markets, Latest, Sections, Regions, Newsletter, Footer, Logo, EmptyState, ui
- `public/logo-dark.png` / `public/logo-light.png`: original brand logos used in the header (dark logo on dark theme, light logo on light theme; shown unmodified)
- `src/index.css`: design tokens (light/dark themes via CSS variables), animations

## Contact addresses used on the site

- support@truepremise.tech
- ads@truepremise.tech

## SEO (step 12)

- `src/seo.ts`: title, description, canonical, Open Graph, Twitter and schema markup for every page, plus robots.txt
- `vite.config.ts`: after the build, writes one HTML file per page into `dist` (for example `dist/politics/article-name.html`, served at `truepremise.tech/politics/article-name`)
- `src/router.ts`: clean URLs (`/politics/article-name`, `/category/politics`, `/region/asia`, `/about`, `/search?q=word`)
- `public/og-default.png`: 1200 x 630 logo card used for link previews on pages without an article photo
- `sitemap.xml` and `news-sitemap.xml` are written live by `functions/sitemap.xml.ts` and `functions/news-sitemap.xml.ts` from the published articles, so no rebuild is needed to keep them current (see Sitemaps below)

## Publishing system, part 1 (step 16)

Articles are published through an API, so a breaking story can go live in a few minutes with no code change and no file upload. The API runs as Cloudflare Pages Functions (folder `functions/`) and stores articles in Workers KV.

- `POST /api/articles`: create an article (API key needed)
- `PUT /api/articles/:slug`: update an article on the same address (API key needed). Send only the fields that change
- `DELETE /api/articles/:slug`: remove an article (API key needed)
- `GET /api/articles`: all published articles, newest first (public). The newest 40 are returned. Use `?limit=100` for up to 100
- `GET /api/articles/:slug`: one article (public)

A wrong or missing key returns `401`. The site reads `GET /api/articles` in the browser. The site has no sample articles. If the API is empty or cannot be reached, every page shows a clean empty state.

### 1. Create the KV namespace

1. Open the Cloudflare dashboard and go to **Storage & Databases**, then **KV**.
2. Click **Create a namespace**, name it `truepremise-articles` and save.

### 2. Bind it to the Pages project as `ARTICLES_KV`

1. Go to **Workers & Pages**, open the True Premise Pages project, then **Settings**, then **Bindings** (called **Functions** in older dashboards).
2. Click **Add**, choose **KV namespace**.
3. Set **Variable name** to exactly `ARTICLES_KV` and pick the namespace from step 1.
4. Add it for **Production**, and for **Preview** if you test there. Save.

### 3. Set the `PUBLISH_API_KEY` environment variable

1. In the same project, go to **Settings**, then **Variables and Secrets**.
2. Click **Add**, choose type **Secret**, name it `PUBLISH_API_KEY`, and paste a long random value (for example the output of `openssl rand -hex 32`).
3. Save, then redeploy the project once (**Deployments**, then **Retry deployment**, or push a commit) so the binding and the secret are active.

Send the key in the `X-API-Key` header. `Authorization: Bearer <key>` also works. Keep the key private: anyone who has it can publish.

### 4. Publish an article

```bash
curl -X POST https://truepremise.tech/api/articles \
  -H "Content-Type: application/json" \
  -H "X-API-Key: YOUR_PUBLISH_API_KEY" \
  -d '{
    "slug": "parliament-passes-reform",
    "headline": "Parliament passes reform after overnight session",
    "subhead": "The vote ends seven months of deadlock.",
    "category": "Politics",
    "region": "Europe",
    "author": "Elena Marchetti",
    "publishedAt": "2026-01-31T09:30:00Z",
    "image": "https://images.pexels.com/photos/21358217/pexels-photo-21358217.jpeg",
    "imageCaption": "Lawmakers gather in the main chamber.",
    "imageCredit": "Pexels",
    "keyPoints": ["The bill passed 312 to 284.", "It ends seven months of deadlock."],
    "body": ["First paragraph.", "## A subhead", "Second paragraph."],
    "tags": ["Parliament", "Elections"],
    "breaking": true,
    "live": false
  }'
```

The answer contains the address of the new article, for example `/politics/parliament-passes-reform`. To change it later, call `PUT /api/articles/parliament-passes-reform` with only the fields that changed.

### Article fields

| Field | Notes |
| --- | --- |
| `slug` | Optional. Lowercase letters, numbers and hyphens. Made from the headline if left out. Cannot change after publishing |
| `headline`, `category`, `region`, `author`, `body` | Required. `category` is one of the 14 site categories and `region` one of the 6 regions |
| `subhead` | Optional. The first paragraph is used if left out |
| `publishedAt`, `updatedAt` | Optional ISO dates. Set to the current time by the server when left out. `updatedAt` is set to the current time on every `PUT` |
| `image`, `imageCaption`, `imageCredit` | Optional. `image` must be an `https://` address. Without an image the site shows a stock photo of the region |
| `keyPoints`, `tags` | Optional arrays of text |
| `body` | Array of paragraphs. A paragraph that starts with `## ` becomes a subhead |
| `breaking` | `true` shows the headline in the breaking ticker. It opens the article |
| `live` | `true` opens the article in the live blog design. Each body paragraph is one update, newest first. See the live format below. Update times are spread between `publishedAt` and `updatedAt` |

Articles from the API appear on the homepage (hero, Top stories, Latest news, Most read, ticker and topic sections), category pages, region pages, search, author pages and Latest Top 5, newest first. A topic with no article yet shows an empty state. Open pages pick up new or changed articles within about 20 seconds, and a normal page refresh shows them at once.

Live format: a body paragraph in a live article can be written as `Result | Party A wins | The final count is in.` (tag, heading, text) or as `Party A wins | The final count is in.` (heading, text). A plain paragraph is also fine: its first sentence becomes the heading.

### Notes

- `public/_routes.json` keeps Functions off the static files, so only `/api/*` and article addresses run code.
- `functions/[category]/[slug].ts` answers a direct link to a new article (which has no HTML file yet) with the site and the correct link preview tags.
- The old built-in sample articles and sample authors are gone from the code, the pages, the search and both sitemaps.
- Local test: `npx wrangler pages dev dist --kv ARTICLES_KV --binding PUBLISH_API_KEY=test-key`

## Newsletter subscribers (step 21)

The subscribe form on the homepage saves subscribers in the same Workers KV namespace as the articles (the `ARTICLES_KV` binding). Nothing new has to be created in Cloudflare. One key is written per subscriber (`sub:<email>`), so subscribers can never clash with article keys.

- `POST /api/subscribe`: used by the website form. It only accepts requests that come from the site itself (matching `Origin`), a JSON body, a valid email and known newsletter ids (`morning`, `markets`, `frontier`). It answers `ok` only after the subscriber is written to KV. Without the KV binding it answers `503` and the form tells the reader honestly that subscriptions are not open yet.
- `POST /api/subscribers`: add a subscriber from your own tools (API key needed). Body: `{ "email": "reader@example.com", "lists": ["morning"] }`
- `GET /api/subscribers`: all subscribers, newest first (API key needed)
- `DELETE /api/subscribers`: remove one, with `?email=reader@example.com` or `{ "email": "..." }` in the body (API key needed)

The key is the same `PUBLISH_API_KEY` as the publishing API, sent in the `X-API-Key` header.

```bash
curl -X POST https://truepremise.tech/api/subscribers \
  -H "Content-Type: application/json" \
  -H "X-API-Key: YOUR_PUBLISH_API_KEY" \
  -d '{"email":"reader@example.com","lists":["morning","markets"]}'
```

## Sitemaps (step 25)

`/sitemap.xml` and `/news-sitemap.xml` are not files. They are built on every request by Pages Functions from the articles in the publishing API (the `ARTICLES_KV` binding).

- `sitemap.xml`: home, live, the 14 category pages, the 6 region pages, about, contact, privacy, terms, corrections, advertise, and every published article (newest 500), newest first. No author pages.
- `news-sitemap.xml`: only articles published in the last 48 hours. It is a valid, empty list when there are none.
- Without the KV binding both lists contain only the real pages.
- `public/_routes.json` lists both addresses so the Functions run for them.
- `/live` shows the newest published article with `live` set to true. With none, it shows an empty state.
- An address that is not a published article (for example an old sample address) answers with the 404 page and a real `404` status.
