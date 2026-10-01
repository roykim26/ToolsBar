const fs = require("node:fs");
const path = require("node:path");

const { REVIEWS_PUBLISHED, reviewSection, getReviewPageFile } = require("../src/config/reviews");
const { reviews } = require("../src/content/reviews");
const { compares } = require("../src/content/compare");
const { rankings } = require("../src/content/rankings");
const { scenarios } = require("../src/content/scenarios");
const { promos } = require("../src/content/promos");
const { renderReviewIndex, renderReviewPage, renderComparePage, renderBestPage, renderHomeReviewSection, renderMethodPage } = require("../src/services/reviewRenderer");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const reviewDir = path.join(publicDir, "reviews");
const homePath = path.join(publicDir, "index.html");

const pages = [
  { name: reviewSection.page, html: renderReviewIndex(reviews, compares, rankings) },
  { name: reviewSection.methodPage, html: renderMethodPage() },
  { name: reviewSection.bestPage, html: renderBestPage(rankings, scenarios) },
  ...reviews.map((review) => ({ name: getReviewPageFile(review.slug), html: renderReviewPage(review) })),
  ...compares.map((compare) => ({ name: `reviews/compare/${compare.pair}.html`, html: renderComparePage(compare) }))
].map((page) => ({ ...page, html: cleanGeneratedHtml(page.html) }));

// 首页标记注入必须先于发布开关：骨架期也要把标记区写成空区，
// 否则首页会残留上一版内容，或干脆缺一个区块导致排版与门禁都对不上。
updateHomeReviewSection();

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

console.log(`Generated review index, method page, best page, ${reviews.length} review page(s) and ${compares.length} compare page(s).`);
console.log("Run npm run sitemap so public/sitemap.xml matches the new public routes.");

/**
 * 就地替换首页的 HOME_REVIEWS 标记区。
 *
 * 未发布或没有可渲染内容时写入空区（两个标记相邻），因此重复运行是幂等的，
 * 首页在骨架期不会出现任何 /reviews 链接。标记缺失直接抛错，避免静默跳过注入。
 */
function updateHomeReviewSection() {
  const startMarker = "<!-- HOME_REVIEWS_START -->";
  const endMarker = "<!-- HOME_REVIEWS_END -->";
  const home = fs.readFileSync(homePath, "utf8");
  const startIndex = home.indexOf(startMarker);
  const endIndex = home.indexOf(endMarker);

  if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
    throw new Error("Homepage review markers are missing or invalid.");
  }

  const section = renderHomeReviewSection({ reviews, compares, rankings, promos });
  const replacement = section
    ? `${startMarker}\n      ${section}\n      ${endMarker}`
    : `${startMarker}\n      ${endMarker}`;
  const updated = home.slice(0, startIndex) + replacement + home.slice(endIndex + endMarker.length);

  if (updated !== home) {
    fs.writeFileSync(homePath, updated, "utf8");
  }
  console.log(section ? "Homepage review section updated." : "Homepage review section is empty (not published or no content yet).");
}

function cleanGeneratedHtml(html) {
  return String(html).replace(/[ \t]+$/gm, "");
}