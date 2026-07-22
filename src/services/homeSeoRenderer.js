const { getToolsByCategory, toolsSeo } = require("../config/toolsSeo");

const HOME_SEO_GROUPS = [
  {
    id: "popular",
    title: "Popular Tools",
    eyebrow: "Popular Tools",
    description: "Start with the tools that most visitors use for quick lookup, formatting, and campaign checks.",
    tools: ["ip-lookup", "domain-lookup", "postcode-lookup", "json-format", "base64", "utm-builder"]
  },
  {
    id: "network",
    title: "Network Tools",
    eyebrow: "Network Tools",
    description: "Check IP, domain, DNS, and postcode data from a focused network tools entry.",
    tools: getToolsByCategory("network").map((tool) => tool.slug),
    categoryHref: "/tools/network"
  },
  {
    id: "developer",
    title: "Developer Tools",
    eyebrow: "Developer Tools",
    description: "Format data, parse tokens, convert encodings, and inspect common development values.",
    tools: ["json-format", "json-to-csv", "url-parser", "base64", "timestamp", "jwt-parser"],
    categoryHref: "/tools/developer"
  },
  {
    id: "marketing",
    title: "Marketing Tools",
    eyebrow: "Marketing Tools",
    description: "Build UTM links, inspect campaign parameters, and organize keyword lists for growth work.",
    tools: getToolsByCategory("marketing").map((tool) => tool.slug),
    categoryHref: "/tools/marketing"
  },
  {
    id: "text",
    title: "Text Tools",
    eyebrow: "Text Tools",
    description: "Count, clean, deduplicate, replace, and convert text for publishing or data preparation.",
    tools: getToolsByCategory("text").map((tool) => tool.slug),
    categoryHref: "/tools/text"
  },
  {
    id: "all",
    title: "All Tools",
    eyebrow: "All Tools",
    description: "Browse the full collection of 30 free web utilities by category.",
    tools: [],
    categoryHref: "/tools"
  }
];

function enhanceHomeSeoHtml(html, route) {
  if (route !== "/" || html.includes("home-seo-topical-hub")) {
    return html;
  }

  const insertionIndex = html.indexOf('<section id="all-tools"');
  if (insertionIndex < 0) {
    return html;
  }

  return `${html.slice(0, insertionIndex)}${renderHomeSeoHub()}${html.slice(insertionIndex)}`;
}

function renderHomeSeoHub() {
  const groups = HOME_SEO_GROUPS.map(renderGroup).join("");
  return `<section class="home-seo-section home-seo-topical-hub" aria-labelledby="homeSeoHubTitle"><div class="section"><div class="home-content-head compact"><div><p class="eyebrow">SEO Tool Categories</p><h2 id="homeSeoHubTitle">Find tools by search intent</h2></div><p>Use these theme entry points to move from the homepage into the right tool category, then into individual tool pages and related guides.</p></div><div class="home-seo-hub-grid">${groups}</div></div></section>`;
}

function renderGroup(group) {
  const cards = group.tools.length
    ? group.tools.map((slug) => {
      const tool = toolsSeo.find((item) => item.slug === slug);
      return `<a href="${escapeHtml(tool.route)}"><strong>${escapeHtml(tool.name)}</strong><span>${escapeHtml(tool.seo.description)}</span></a>`;
    }).join("")
    : `<a href="/tools"><strong>Browse all 30 tools</strong><span>Open the full tools directory with Network, Developer, Marketing, Text, Converter, and Productivity pages.</span></a>`;
  const categoryLink = group.categoryHref ? `<a class="home-seo-hub-more" href="${escapeHtml(group.categoryHref)}">View ${escapeHtml(group.title)} →</a>` : "";

  return `<article class="home-seo-hub-card" data-home-seo-group="${escapeHtml(group.id)}"><div class="home-seo-hub-card-head"><p class="eyebrow">${escapeHtml(group.eyebrow)}</p><h3>${escapeHtml(group.title)}</h3><p>${escapeHtml(group.description)}</p>${categoryLink}</div><div class="home-seo-hub-tools">${cards}</div></article>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

module.exports = { enhanceHomeSeoHtml, HOME_SEO_GROUPS };
