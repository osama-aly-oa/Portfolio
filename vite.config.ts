import { defineConfig } from "vite";
import { readFileSync } from "node:fs";
function partial(name: string) {
  return readFileSync("src/" + name + ".html", "utf8");
}
const site = process.env.SITE_URL ? new URL(process.env.SITE_URL) : null;
if (
  site &&
  (site.protocol !== "https:" ||
    site.search ||
    site.hash ||
    site.username ||
    site.password)
) {
  throw new Error(
    "SITE_URL must be a public HTTPS address without query parameters or a fragment",
  );
}
if (site && !site.pathname.endsWith("/")) site.pathname += "/";
export default defineConfig({
  base: "./",
  plugins: [
    {
      name: "portfolio-sections",
      generateBundle() {
        if (!site) return;
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site.href.replaceAll("&", "&amp;")}</loc></url></urlset>\n`,
        });
      },
      transformIndexHtml: {
        order: "pre",
        handler(html) {
          if (site) {
            const url = site.href.replaceAll("&", "&amp;");
            html = html.replace(
              "</head>",
              () =>
                `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}"></head>`,
            );
          }
          return html.replace(
            /<!-- (covers|list|filter|groups|dialogs) -->/g,
            (_, name) =>
              name === "covers"
                ? [1, 2, 3, 4, 5].map((n) => partial("covers/" + n)).join("")
                : partial(name),
          );
        },
      },
      handleHotUpdate({ file, server }) {
        if (file.endsWith(".html")) server.ws.send({ type: "full-reload" });
      },
    },
  ],
});
