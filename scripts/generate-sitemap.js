const fs = require("node:fs");
const path = require("node:path");

const { publicRoutes } = require("../src/config/publicRoutes");
const { getLastModified } = require("../src/config/seoDates");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const outputPath = path.join(publicDir, "sitemap.xml");
const origin = "{{SITE_ORIGIN}}";

const entries = Array.from(publicRoutes, ([route, file]) => {
  const filePath = path.join(publicDir, file);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Cannot add missing page to sitemap: public/${file}`);
  }

  const lastModified = getLastModified(route);
  const url = route === "/" ? `${origin}/` : `${origin}${route}`;

  return [
    "  <url>",
    `    <loc>${escapeXml(url)}</loc>`,
    `    <lastmod>${lastModified}</lastmod>`,
    "  </url>"
  ].join("\n");
});

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...entries,
  "</urlset>",
  ""
].join("\n");

fs.writeFileSync(outputPath, sitemap, "utf8");
console.log(`Generated public/sitemap.xml with ${entries.length} URLs.`);

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
