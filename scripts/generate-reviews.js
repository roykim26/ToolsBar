const fs = require("node:fs");
const path = require("node:path");

const { REVIEWS_PUBLISHED, reviewSection } = require("../src/config/reviews");
const { reviews } = require("../src/content/reviews");
const { compares } = require("../src/content/compare");
const { renderReviewIndex, renderReviewPage, renderComparePage, renderMethodPage } = require("../src/services/reviewRenderer");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const reviewDir = path.join(publicDir, "reviews");

const pages = [
  { name: reviewSection.page, html: renderReviewIndex(reviews, compares) },
  { name: reviewSection.methodPage, html: renderMethodPage() },
  ...reviews.map((review) => ({ name: `reviews/${review.slug}.html`, html: renderReviewPage(review) })),
  ...compares.map((compare) => ({ name: `reviews/compare/${compare.pair}.html`, html: renderComparePage(compare) }))
].map((page) => ({ ...page, html: cleanGeneratedHtml(page.html) }));

if (!REVIEWS_PUBLISHED) {
  // 骨架阶段：只渲染并保留在内存中，用于证明模板可用且可通过校验，不写入 public/。
  console.log(`Review module is not published (REVIEWS_PUBLISHED=false). Rendered ${pages.length} page(s) in memory, nothing written.`);
  console.log("Run npm run reviews:check to validate. Set REVIEWS_PUBLISHED=true in src/config/reviews.js only after real review content exists.");
  process.exit(0);
}

fs.mkdirSync(reviewDir, { recursive: true });
for (const page of pages) {
  const target = path.join(publicDir, page.name);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, page.html, "utf8");
}

console.log(`Generated review index, method page, ${reviews.length} review page(s) and ${compares.length} compare page(s).`);
console.log("Run npm run sitemap so public/sitemap.xml matches the new public routes.");

function cleanGeneratedHtml(html) {
  return String(html).replace(/[ \t]+$/gm, "");
}
