import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { createServer, defineConfig, type Plugin } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** One timestamp for the whole build, so the dates in every page and in the sitemaps agree. */
const BUILD_TIME = Date.now();

/**
 * SEO build step. After the normal build it writes, into dist:
 *   - one HTML file per page (home, live, categories, regions, trust pages, search, 404).
 *     Articles are never written here: they come only from the publishing API at run time
 *     with its own title, description, canonical, Open Graph, Twitter and schema tags
 *   - robots.txt
 *     (sitemap.xml and news-sitemap.xml are not written here: functions/sitemap.xml.ts and
 *     functions/news-sitemap.xml.ts build them on every request from the publishing API)
 *
 * Files are written as /politics/article-name.html, so the host serves them at the clean URL
 * /politics/article-name (Cloudflare Pages and most static hosts remove the .html).
 * The 404.html file is served by Cloudflare Pages for every address that does not exist.
 */
function seoPages(): Plugin {
  let outDir = "dist";
  let root = __dirname;
  return {
    name: "true-premise-seo-pages",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
      root = config.root;
    },
    async closeBundle() {
      const template = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
      const server = await createServer({
        root,
        configFile: false,
        logLevel: "error",
        appType: "custom",
        server: { middlewareMode: true, hmr: false, watch: null },
        optimizeDeps: { noDiscovery: true, include: [] },
        define: { __BUILD_TIME__: String(BUILD_TIME) },
      });
      try {
        const seo = (await server.ssrLoadModule("/src/seo.ts")) as typeof import("./src/seo");
        const { parseRoute } = (await server.ssrLoadModule("/src/router.ts")) as typeof import("./src/router");

        const render = (pagePath: string, route: ReturnType<typeof parseRoute>) => {
          const data = seo.seoFor(route);
          return template
            .replace(/\s*<title\b[^>]*data-seo[^>]*>[\s\S]*?<\/title>/g, "")
            .replace(/\s*<(?:meta|link)\b[^>]*\bdata-seo\b[^>]*>/g, "")
            .replace("<head>", `<head data-seo-path="${pagePath}">`)
            .replace("</head>", `    ${seo.headHtml(data)}\n  </head>`)
            .replace(/<body([^>]*)>/, `<body$1>\n    ${seo.noscriptHtml(route, data)}`);
        };
        const write = (file: string, content: string) => {
          const target = path.join(outDir, file);
          fs.mkdirSync(path.dirname(target), { recursive: true });
          fs.writeFileSync(target, content);
        };

        for (const page of seo.allPages()) {
          const file = page.path === "/" ? "index.html" : `${page.path.slice(1)}.html`;
          write(file, render(page.path, page.route));
        }
        write("404.html", render("/404", { name: "notfound" }));
        // sitemap.xml and news-sitemap.xml are written live by Cloudflare Pages Functions from the published articles.
        write("robots.txt", seo.robotsTxt());
      } finally {
        await server.close();
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), seoPages()],
  define: { __BUILD_TIME__: String(BUILD_TIME) },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
