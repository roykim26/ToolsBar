const http = require("node:http");

const port = 3995;
process.env.PORT = String(port);
process.env.SITE_ORIGIN = `http://localhost:${port}`;
process.env.ADS_ENABLED = "false";
process.env.APP_VERSION = "final-seo-audit";

const { createServer } = require("../server");
const { articles } = require("../src/content/articles");
const { publicRoutes } = require("../src/config/publicRoutes");
const {
  toolsSeo,
  toolDirectoryPages,
  getToolsByCategory
} = require("../src/config/toolsSeo");
const { getLastModified } = require("../src/config/seoDates");
const { renderTemplate } = require("../src/config/siteConfig");
const domainSnapshot = require("./domain-lookup-seo-snapshot.json");

const bingShortDescriptionRoutes = [
  "/tools/ip-lookup",
  "/tools/postcode-lookup",
  "/",
  "/tools/domain-lookup",
  "/tools/mbti-test",
  "/tools/network",
  "/articles/jwt-three-parts-explained",
  "/articles/unix-timestamp-10-vs-13",
  "/articles",
  "/disclaimer",
  "/privacy"
];

const bingShortTitleRoutes = [
  "/articles",
  "/disclaimer",
  "/privacy"
];

const server = createServer();

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => {
    server.close();
  });

async function run() {
  await new Promise((resolve) => server.listen(port, resolve));

  const toolPages = await Promise.all(toolsSeo.map(async (tool) => ({
    tool,
    page: await request(tool.route)
  })));
  const directoryPages = await Promise.all(toolDirectoryPages.map(async (directoryPage) => ({
    directoryPage,
    page: await request(directoryPage.route)
  })));
  const articlePages = await Promise.all(articles.map(async (article) => ({
    article,
    page: await request(`/articles/${article.slug}`)
  })));
  const sitemap = await request("/sitemap.xml");
  const allPublicPages = await Promise.all(Array.from(publicRoutes.keys()).map(async (route) => ({
    route,
    page: await request(route)
  })));

  for (const { tool, page } of toolPages) {
    assert(page.status === 200, `${tool.route} returned HTTP ${page.status}.`);
    assert(hasNonEmptyTag(page.body, "title"), `${tool.route} is missing SEO title.`);
    assert(page.body.includes(`<meta name="description"`) && page.body.includes(tool.seo.description), `${tool.route} is missing SEO description.`);
    assert(page.body.includes(`<h1`) && page.body.includes(tool.seo.h1), `${tool.route} is missing H1.`);
    assert(page.body.includes(`rel="canonical" href="http://localhost:${port}${tool.route}"`), `${tool.route} is missing canonical URL.`);
    const hasNativeFaq = hasNativeFaqBlock(page.body);
    const hasSeoFaq = hasSeoFaqBlock(page.body);
    assert(hasNativeFaq || hasSeoFaq, `${tool.route} is missing visible FAQ entries.`);
    assert(!(hasNativeFaq && hasSeoFaq), `${tool.route} has duplicate FAQ blocks.`);
    if (hasSeoFaq) {
      assert(countOccurrences(page.body, "<summary>") >= tool.faq.length, `${tool.route} is missing visible SEO FAQ entries.`);
    }
    const hasNativeRelatedTools = hasNativeRelatedToolsBlockSafe(page.body);
    const hasSeoRelatedTools = page.body.includes("tool-related-tools-grid");
    assert(hasNativeRelatedTools || hasSeoRelatedTools, `${tool.route} is missing Related Tools block.`);
    assert(!(hasNativeRelatedTools && hasSeoRelatedTools), `${tool.route} has duplicate Related Tools blocks.`);
    assert(!hasDuplicateNativeRelatedTools(page.body), `${tool.route} has duplicate native Related Tools blocks.`);
    if (hasSeoRelatedTools) {
      assert(tool.relatedTools.every((slug) => page.body.includes(`/tools/${slug}`)), `${tool.route} is missing one or more related tool links.`);
    }
    assert(page.body.includes('"@type":"SoftwareApplication"'), `${tool.route} is missing SoftwareApplication schema.`);
    assert(page.body.includes('"@type":"FAQPage"'), `${tool.route} is missing FAQ schema.`);
    assert(page.body.includes('"@type":"BreadcrumbList"'), `${tool.route} is missing Breadcrumb schema.`);
    if (tool.route === "/tools/ip-lookup") {
      assert(countOccurrences(page.body, '"@type":"SoftwareApplication"') === 1, "IP tool must expose exactly one SoftwareApplication schema.");
      assert(countOccurrences(page.body, '"@type":"FAQPage"') === 1, "IP tool must expose exactly one FAQPage schema.");
      assert(countOccurrences(page.body, 'rel="canonical"') === 1, "IP tool must expose exactly one canonical link.");
    }
    assert(!page.body.includes("{{SITE_ORIGIN}}") && !page.body.includes("{{SITE_NAME}}"), `${tool.route} has unresolved template placeholders.`);
  }

  const protectedDomainPage = toolPages.find(({ tool }) => tool.route === domainSnapshot.route)?.page;
  assert(protectedDomainPage?.status === 200, "Protected Domain route is unavailable.");
  assert(getTagContent(protectedDomainPage.body, "title") === renderTemplate(domainSnapshot.title), "Domain title differs from the approved snapshot.");
  assert(getMetaDescription(protectedDomainPage.body) === renderTemplate(domainSnapshot.description), "Domain description differs from the approved snapshot.");
  assert(getTagContent(protectedDomainPage.body, "h1") === domainSnapshot.h1, "Domain H1 differs from the approved snapshot.");
  assert(protectedDomainPage.body.includes(`rel="canonical" href="${renderTemplate(domainSnapshot.canonical)}"`), "Domain canonical differs from the approved snapshot.");
  for (const [schemaType, expectedCount] of Object.entries(domainSnapshot.schemaCounts)) {
    assert(countOccurrences(protectedDomainPage.body, `"@type":"${schemaType}"`) === expectedCount, `Domain ${schemaType} schema count differs from the approved snapshot.`);
  }
  assert(publicRoutes.get(domainSnapshot.route) === domainSnapshot.page, "Domain public route differs from the approved snapshot.");
  for (const forbiddenRoute of domainSnapshot.forbiddenRoutes) {
    assert(!publicRoutes.has(forbiddenRoute), `Competing Domain route is public: ${forbiddenRoute}.`);
    assert(!sitemap.body.includes(`<loc>http://localhost:${port}${forbiddenRoute}</loc>`), `Competing Domain route appears in Sitemap: ${forbiddenRoute}.`);
  }
  assert(countOccurrences(sitemap.body, `<loc>http://localhost:${port}${domainSnapshot.route}</loc>`) === 1, "Domain canonical must appear exactly once in Sitemap.");

  for (const { directoryPage, page } of directoryPages) {
    const categoryTools = directoryPage.route === "/tools" ? toolsSeo : getToolsByCategory(directoryPage.slug);
    assert(page.status === 200, `${directoryPage.route} returned HTTP ${page.status}.`);
    assert(page.body.includes(directoryPage.h1), `${directoryPage.route} is missing H1.`);
    assert(page.body.includes('"@type":"CollectionPage"') && page.body.includes('"@type":"ItemList"'), `${directoryPage.route} is missing collection schema.`);
    assert(categoryTools.every((tool) => page.body.includes(tool.route)), `${directoryPage.route} is missing one or more expected tool links.`);
    assert(!page.body.includes("{{SITE_ORIGIN}}") && !page.body.includes("{{SITE_NAME}}"), `${directoryPage.route} has unresolved template placeholders.`);
  }

  for (const { article, page } of articlePages) {
    assert(page.status === 200, `/articles/${article.slug} returned HTTP ${page.status}.`);
    assert(article.relatedTools.every((toolPath) => page.body.includes(toolPath)), `/articles/${article.slug} is missing one or more related tool links.`);
    assert(page.body.includes('"@type":"Article"') && page.body.includes('"@type":"SoftwareApplication"'), `/articles/${article.slug} is missing article-tool schema binding.`);
  }

  assert(sitemap.status === 200, `/sitemap.xml returned HTTP ${sitemap.status}.`);
  assert(countOccurrences(sitemap.body, "<loc>") === publicRoutes.size, `Sitemap expected ${publicRoutes.size} URLs.`);
  assert(!sitemap.body.includes("/api/") && !sitemap.body.includes("/404"), "Sitemap includes non-indexable routes.");
  assert(!sitemap.body.includes("{{SITE_ORIGIN}}"), "Rendered sitemap still contains SITE_ORIGIN placeholder.");
  for (const route of publicRoutes.keys()) {
    const sitemapRoute = route === "/" ? `http://localhost:${port}/` : `http://localhost:${port}${route}`;
    const entry = sitemap.body.match(new RegExp(`<url>\\s*<loc>${escapeRegExp(sitemapRoute)}</loc>\\s*<lastmod>([^<]+)</lastmod>\\s*</url>`));
    assert(entry && entry[1] === getLastModified(route), `${route} has an inaccurate sitemap lastmod.`);
  }

  const broken = allPublicPages.filter(({ page }) => page.status !== 200);
  assert(broken.length === 0, `Public route availability check failed: ${broken.map((item) => `${item.route}=${item.page.status}`).join(", ")}`);

  for (const { route, page } of allPublicPages) {
    assert(page.body.includes('property="og:type"'), `${route} is missing Open Graph metadata.`);
    assert(page.body.includes('property="og:title"') && page.body.includes('property="og:description"'), `${route} is missing Open Graph title/description.`);
    assert(page.body.includes('name="twitter:card"') && page.body.includes('name="twitter:title"') && page.body.includes('name="twitter:description"'), `${route} is missing Twitter metadata.`);
    assert(!page.body.includes("{{SITE_ORIGIN}}") && !page.body.includes("{{SITE_NAME}}"), `${route} has unresolved social metadata placeholders.`);
  }

  for (const route of bingShortDescriptionRoutes) {
    const publicPage = allPublicPages.find((item) => item.route === route);
    const description = getMetaDescription(publicPage?.page.body || "");
    assert(description.length >= 80, `${route} has a short meta description (${description.length} characters).`);
  }

  for (const route of bingShortTitleRoutes) {
    const publicPage = allPublicPages.find((item) => item.route === route);
    const title = getTagContent(publicPage?.page.body || "", "title");
    assert(title.length >= 24, `${route} has a short title (${title.length} characters).`);
  }

  console.log(`Final SEO audit passed: ${toolsSeo.length} tools, ${toolDirectoryPages.length} directory pages, ${articles.length} articles, ${publicRoutes.size} public routes.`);
}

function request(route) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:${port}${route}`, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => {
        body += chunk;
      });
      res.on("end", () => resolve({ status: res.statusCode, body }));
    }).on("error", reject);
  });
}

function countOccurrences(value, pattern) {
  return value.split(pattern).length - 1;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasNonEmptyTag(html, tagName) {
  return Boolean(getTagContent(html, tagName));
}

function getTagContent(html, tagName) {
  const match = html.match(new RegExp(`<${tagName}[^>]*>(.*?)</${tagName}>`, "is"));
  return match ? decodeHtml(match[1]).trim() : "";
}

function getMetaDescription(html) {
  const match = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["'][^>]*>/i);
  return match ? decodeHtml(match[1]).trim() : "";
}

function decodeHtml(value) {
  return value
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
}

function hasNativeRelatedToolsBlock(html) {
  const candidatePattern = /<(aside|section)\b[^>]*(?:class=["'][^"']*\b(side-panel|utm-related)\b[^"']*["']|aria-label=["'][^"']*相关工具[^"']*["'])[^>]*>/gi;
  for (const match of html.matchAll(candidatePattern)) {
    const tagName = match[1].toLowerCase();
    const rest = html.slice(match.index);
    const closeIndex = rest.indexOf(`</${tagName}>`);
    const block = closeIndex >= 0 ? rest.slice(0, closeIndex) : rest.slice(0, 1600);
    if (/<h2[^>]*>[^<]*相关工具[^<]*<\/h2>/i.test(block)) return true;
  }
  return false;
}

function hasNativeRelatedToolsBlockSafe(html) {
  const candidatePattern = /<(aside|section)\b[^>]*(?:class=["'][^"']*\b(side-panel|utm-related)\b[^"']*["']|aria-label=["'][^"']*\u76f8\u5173\u5de5\u5177[^"']*["'])[^>]*>/gi;
  for (const match of html.matchAll(candidatePattern)) {
    const tagName = match[1].toLowerCase();
    const rest = html.slice(match.index);
    const closeIndex = rest.indexOf(`</${tagName}>`);
    const block = closeIndex >= 0 ? rest.slice(0, closeIndex) : rest.slice(0, 1600);
    if (/<h2[^>]*>[^<]*\u76f8\u5173\u5de5\u5177[^<]*<\/h2>/i.test(block)) return true;
  }
  return false;
}

function hasDuplicateNativeRelatedTools(html) {
  const articleIndex = html.indexOf('class="article-band"');
  return html.includes("utm-related") && articleIndex >= 0 && html.slice(articleIndex).includes("side-panel");
}

function hasNativeFaqBlock(html) {
  return html.includes('<section id="faq"') || /<section\b[^>]*class=["'][^"']*\bfaq-section\b/i.test(html);
}

function hasSeoFaqBlock(html) {
  return html.includes('class="section tool-seo-faq"') || html.includes('id="seo-faq"');
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}
