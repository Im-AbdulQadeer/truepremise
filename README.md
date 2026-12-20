# True Premise: International News

Homepage for **truepremise.tech**, built with React 19, Vite 7 and Tailwind CSS 4.

```bash
npm install
npm run dev      # local development
npm run build    # production build -> dist/ (one HTML file per page, sitemaps, robots.txt, 404.html)
npm run preview  # preview the build
```

## Structure

- `src/data.ts`: 14 categories (World, Politics, Business, Economy, Technology, Science, Health, Environment, Security, Defence, Society, Culture, Sports, Others), regions, stories, ticker and market data (edit content here)
- `src/components/`: Header, Ticker, Hero, Markets, Latest, Sections, Regions, Newsletter, Footer, Logo, ui
- `public/logo-dark.png` / `public/logo-light.png`: original brand logos used in the header (dark logo on dark theme, light logo on light theme; shown unmodified)
- `src/index.css`: design tokens (light/dark themes via CSS variables), animations

## Contact addresses used on the site

- support@truepremise.tech
- ads@truepremise.tech

## SEO (step 12)

- `src/seo.ts`: title, description, canonical, Open Graph, Twitter and schema markup for every page, plus sitemap.xml, news-sitemap.xml and robots.txt
- `vite.config.ts`: after the build, writes one HTML file per page into `dist` (for example `dist/politics/article-name.html`, served at `truepremise.tech/politics/article-name`)
- `src/router.ts`: clean URLs (`/politics/article-name`, `/category/politics`, `/region/asia`, `/about`, `/search?q=word`)
- `public/og-default.png`: 1200 x 630 logo card used for link previews on pages without an article photo
- Rebuild and redeploy daily so the news sitemap always lists the last 48 hours
