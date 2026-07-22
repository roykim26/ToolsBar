const TOOL_CATEGORIES = [
  {
    slug: "network",
    label: "Network Tools",
    title: "Network Tools - Free IP, Domain and DNS Utilities | {{SITE_NAME}}",
    description: "Free network utilities for IP lookup, domain lookup, DNS records, and postcode lookup.",
    h1: "Network Tools",
    summary: "Check public network, domain, DNS, and postcode information from one lightweight directory.",
    icon: "NET"
  },
  {
    slug: "developer",
    label: "Developer Tools",
    title: "Developer Tools - Free JSON, URL, JWT and Debug Utilities | {{SITE_NAME}}",
    description: "Free developer utilities for JSON formatting, URL parsing, Base64, timestamps, UUID, hashes, regex, JWT, and Cron.",
    h1: "Developer Tools",
    summary: "Format, parse, encode, decode, and debug common development data without opening a full IDE.",
    icon: "DEV"
  },
  {
    slug: "marketing",
    label: "Marketing Tools",
    title: "Marketing Tools - Free UTM and Keyword Utilities | {{SITE_NAME}}",
    description: "Free marketing utilities for UTM building, UTM analysis, and keyword grouping.",
    h1: "Marketing Tools",
    summary: "Prepare campaign links and organize keyword lists before publishing or reporting.",
    icon: "MKT"
  },
  {
    slug: "text",
    label: "Text Tools",
    title: "Text Tools - Free Text Statistics and Cleanup Utilities | {{SITE_NAME}}",
    description: "Free text utilities for statistics, deduplication, sorting, character limits, batch replacement, and case conversion.",
    h1: "Text Tools",
    summary: "Clean, count, transform, and standardize text for content, data, and daily editing work.",
    icon: "TXT"
  },
  {
    slug: "converter",
    label: "Converter Tools",
    title: "Converter Tools - Free Currency, Timezone, Color and URL Converters | {{SITE_NAME}}",
    description: "Free converter utilities for currency, time zones, colors, and URL encoding or decoding.",
    h1: "Converter Tools",
    summary: "Convert common values and formats quickly, with clear inputs and copyable results.",
    icon: "CVT"
  },
  {
    slug: "productivity",
    label: "Productivity Tools",
    title: "Productivity Tools - Free QR, Password, MBTI and Pace Utilities | {{SITE_NAME}}",
    description: "Free productivity utilities for QR codes, passwords, MBTI testing, and running pace calculations.",
    h1: "Productivity Tools",
    summary: "Generate practical outputs and finish small everyday calculations from focused tool pages.",
    icon: "PRO"
  }
];

const TOOLS_INDEX_SEO = {
  slug: "",
  route: "/tools",
  label: "Online Tools",
  title: "Online Tools - Free Web Utilities Collection",
  description: "Browse a free collection of web utilities for network lookup, development, marketing, text processing, conversion, and productivity tasks.",
  h1: "Free Online Tools",
  summary: "A curated directory of 30 free browser-based and server-assisted utilities grouped by task."
};

const ARTICLE_BY_TOPIC = {
  json: ["json-format-error-guide"],
  timestamp: ["unix-timestamp-10-vs-13"],
  base64: ["base64-chinese-garbled-text"],
  jwt: ["jwt-three-parts-explained"],
  dns: ["dns-record-types-guide"],
  utm: ["utm-parameters-guide"],
  cron: ["cron-expression-examples"],
  text: ["text-deduplicate-sort-guide"]
};

const COMMON_FAQS = [
  {
    question: (name) => `${name} is free to use?`,
    answer: (name) => `Yes. ${name} is currently available as a free online utility.`
  },
  {
    question: (name) => `Do I need an account to use ${name}?`,
    answer: () => "No account or registration is required for normal use."
  },
  {
    question: (name) => `Can I use ${name} on mobile?`,
    answer: (name) => `Yes. ${name} works in modern mobile browsers, while large inputs are usually easier to handle on desktop.`
  }
];

const EXPECTED_TOOL_SLUGS = [
  "ip-lookup",
  "domain-lookup",
  "dns-lookup",
  "postcode-lookup",
  "json-format",
  "json-to-csv",
  "url-parser",
  "base64",
  "timestamp",
  "uuid-generator",
  "hash-generator",
  "regex-tester",
  "jwt-parser",
  "cron-parser",
  "utm-builder",
  "utm-analyzer",
  "keyword-grouper",
  "text-stats",
  "text-dedupe-sort",
  "character-limit",
  "batch-replace",
  "case-converter",
  "currency-converter",
  "timezone-converter",
  "color-converter",
  "url-encode",
  "qr-generator",
  "password-generator",
  "mbti-test",
  "running-pace-calculator"
];

const TOOL_DEFINITIONS = [
  tool("ip-lookup", "IP Lookup", "IP 归属地查询", "network", "Find the region, city, ISP, and reference location for a public IP address.", ["ip lookup", "ip address lookup", "ip location", "IP 查询"], ["Enter an IPv4 or IPv6 address.", "Run the lookup and review the returned region and ISP.", "Copy or compare the result for troubleshooting."], ["domain-lookup", "dns-lookup", "url-parser"], ARTICLE_BY_TOPIC.dns),
  tool("domain-lookup", "Domain Lookup", "域名查询", "network", "Resolve a domain name to IPv4, IPv6, CNAME, and related IP location details.", ["domain lookup", "domain resolver", "CNAME lookup", "域名查询"], ["Enter a domain name.", "Check resolved IPv4, IPv6, and CNAME records.", "Use the result to compare DNS and hosting behavior."], ["ip-lookup", "dns-lookup", "url-parser"], ARTICLE_BY_TOPIC.dns),
  tool("dns-lookup", "DNS Lookup", "DNS 查询", "network", "Query common DNS record types including A, AAAA, CNAME, MX, TXT, NS, and SOA.", ["dns lookup", "DNS records", "MX lookup", "TXT lookup"], ["Enter a domain name.", "Choose the DNS record type.", "Review returned records and retry after DNS propagation if needed."], ["domain-lookup", "ip-lookup", "url-parser"], ARTICLE_BY_TOPIC.dns),
  tool("postcode-lookup", "Postcode Lookup", "邮政编码查询", "network", "Search common postcode and area references by code or location keyword.", ["postcode lookup", "zip lookup", "postal code", "邮编查询"], ["Enter a postcode or area keyword.", "Review matching locations.", "Use the result as a quick reference before shipping or forms."], ["timezone-converter", "currency-converter", "running-pace-calculator"]),
  tool("json-format", "JSON Formatter", "JSON 格式化工具", "developer", "Format, minify, and validate JSON text for API debugging and data cleanup.", ["json formatter", "json beautifier", "json validator", "JSON 格式化"], ["Paste JSON text.", "Format, compress, or validate it.", "Copy the cleaned output or inspect the error position."], ["json-to-csv", "jwt-parser", "base64"], ARTICLE_BY_TOPIC.json),
  tool("json-to-csv", "JSON to CSV", "JSON 转 CSV 工具", "developer", "Convert an array of JSON objects into CSV text for spreadsheets and reports.", ["json to csv", "csv converter", "JSON 转 CSV"], ["Paste a JSON object array.", "Convert it to CSV.", "Copy the table text into a spreadsheet or file."], ["json-format", "text-stats", "batch-replace"], ARTICLE_BY_TOPIC.json),
  tool("url-parser", "URL Parser", "URL 解析器", "developer", "Break a URL into protocol, host, path, query parameters, and hash fragments.", ["url parser", "query parser", "link analyzer", "URL 解析"], ["Paste a full URL.", "Parse each URL component.", "Copy query parameters or inspect tracking fields."], ["url-encode", "utm-analyzer", "dns-lookup"], ARTICLE_BY_TOPIC.utm),
  tool("base64", "Base64 Encoder Decoder", "Base64 编码解码工具", "developer", "Encode and decode Base64 text, including UTF-8 content and Base64URL-style data.", ["base64 encode", "base64 decode", "Base64 转换"], ["Paste text or Base64 data.", "Choose encode or decode.", "Copy the converted result."], ["json-format", "url-encode", "jwt-parser"], ARTICLE_BY_TOPIC.base64),
  tool("timestamp", "Timestamp Converter", "时间戳转换工具", "developer", "Convert Unix timestamps and readable dates across local time and UTC views.", ["timestamp converter", "unix time", "时间戳转换"], ["Enter a timestamp or date.", "Convert between seconds, milliseconds, local time, and UTC.", "Copy the normalized value for logs or APIs."], ["timezone-converter", "cron-parser", "uuid-generator"], ARTICLE_BY_TOPIC.timestamp),
  tool("uuid-generator", "UUID Generator", "UUID 生成器", "developer", "Generate batches of UUID values with optional case and hyphen formatting.", ["uuid generator", "guid generator", "UUID 生成"], ["Choose the number of UUIDs.", "Generate the list.", "Copy the identifiers into test data or configs."], ["hash-generator", "password-generator", "json-format"]),
  tool("hash-generator", "Hash Generator", "哈希生成工具", "developer", "Generate MD5 and SHA-family hashes for text snippets and quick comparisons.", ["hash generator", "md5", "sha256", "哈希生成"], ["Paste the source text.", "Generate the selected hash values.", "Copy the digest for comparison or documentation."], ["jwt-parser", "base64", "password-generator"]),
  tool("regex-tester", "Regex Tester", "正则表达式测试器", "developer", "Test regular expressions against sample text and inspect matches, groups, and positions.", ["regex tester", "regular expression", "正则测试"], ["Enter a regular expression.", "Paste sample text.", "Run matching and review captured groups."], ["text-stats", "batch-replace", "json-format"]),
  tool("jwt-parser", "JWT Parser", "JWT 解析器", "developer", "Decode JWT headers and payloads for inspection during authentication debugging.", ["jwt parser", "jwt decoder", "token parser", "JWT 解析"], ["Paste a JWT token.", "Decode the header and payload.", "Inspect claims and expiration fields."], ["json-format", "base64", "hash-generator"], ARTICLE_BY_TOPIC.jwt),
  tool("cron-parser", "Cron Parser", "Cron 表达式解析器", "developer", "Parse Cron expressions and preview upcoming execution times.", ["cron parser", "cron expression", "crontab", "Cron 解析"], ["Enter a Cron expression.", "Parse the fields.", "Review upcoming run times for schedule checks."], ["timestamp", "timezone-converter", "regex-tester"], ARTICLE_BY_TOPIC.cron),
  tool("utm-builder", "UTM Builder", "UTM 链接生成器", "marketing", "Build campaign URLs with consistent UTM source, medium, campaign, content, and term parameters.", ["utm builder", "campaign url", "tracking link", "UTM 生成"], ["Enter the landing page URL.", "Fill in UTM campaign fields.", "Generate and copy the campaign link."], ["utm-analyzer", "url-parser", "keyword-grouper", "url-encode"], ARTICLE_BY_TOPIC.utm),
  tool("utm-analyzer", "UTM Analyzer", "UTM 参数提取器", "marketing", "Extract and compare UTM parameters from one or more campaign URLs.", ["utm analyzer", "utm checker", "campaign tracking", "UTM 参数"], ["Paste campaign links.", "Extract UTM fields.", "Review missing or inconsistent parameters."], ["utm-builder", "url-parser", "keyword-grouper"], ARTICLE_BY_TOPIC.utm),
  tool("keyword-grouper", "Keyword Grouper", "关键词分组工具", "marketing", "Group keyword lists by rules for SEO planning, ads, and content organization.", ["keyword grouper", "keyword clustering", "SEO keywords", "关键词分组"], ["Paste a keyword list.", "Set grouping rules or separators.", "Copy grouped keywords for planning."], ["utm-builder", "utm-analyzer", "text-dedupe-sort"], ARTICLE_BY_TOPIC.utm),
  tool("text-stats", "Text Statistics", "文本字符统计工具", "text", "Count characters, words, lines, and other text length indicators.", ["text statistics", "character count", "word count", "字数统计"], ["Paste text.", "Review character, word, and line counts.", "Use the numbers for editing or publishing checks."], ["character-limit", "text-dedupe-sort", "case-converter"], ARTICLE_BY_TOPIC.text),
  tool("text-dedupe-sort", "Text Dedupe and Sort", "文本去重排序工具", "text", "Remove duplicate lines, clean blank lines, and sort text lists.", ["text dedupe", "remove duplicate lines", "sort lines", "文本去重"], ["Paste line-based text.", "Choose cleanup and sorting options.", "Copy the deduplicated result."], ["text-stats", "case-converter", "batch-replace"], ARTICLE_BY_TOPIC.text),
  tool("character-limit", "Character Limit Checker", "字符限制检查器", "text", "Check titles, descriptions, and content against practical character limits.", ["character limit", "title length", "description length", "字符限制"], ["Enter title, description, or body text.", "Run the limit check.", "Adjust copy based on the returned counts."], ["text-stats", "batch-replace", "case-converter"], ARTICLE_BY_TOPIC.text),
  tool("batch-replace", "Batch Replace", "文本批量替换工具", "text", "Apply multiple find-and-replace rules to clean copy, links, and structured text.", ["batch replace", "find replace", "text cleanup", "批量替换"], ["Paste source text.", "Add replacement rules.", "Run the replacement and copy the cleaned result."], ["text-dedupe-sort", "text-stats", "regex-tester"], ARTICLE_BY_TOPIC.text),
  tool("case-converter", "Case Converter", "大小写转换工具", "text", "Convert words and identifiers between camelCase, PascalCase, snake_case, kebab-case, upper, and lower case.", ["case converter", "camelcase", "snake case", "大小写转换"], ["Paste words or identifiers.", "Choose the target case style.", "Copy the converted output."], ["text-stats", "text-dedupe-sort", "batch-replace"], ARTICLE_BY_TOPIC.text),
  tool("currency-converter", "Currency Converter", "货币换算工具", "converter", "Convert between common currencies with a quick reference exchange-rate workflow.", ["currency converter", "exchange rate", "货币换算"], ["Enter an amount.", "Choose source and target currencies.", "Calculate and review the converted value."], ["timezone-converter", "postcode-lookup", "running-pace-calculator"]),
  tool("timezone-converter", "Timezone Converter", "时区换算器", "converter", "Convert dates and times across common time zones for scheduling and logs.", ["timezone converter", "world time", "UTC converter", "时区换算"], ["Enter a date and time.", "Choose source and target time zones.", "Copy the converted time for scheduling."], ["timestamp", "cron-parser", "currency-converter"], ARTICLE_BY_TOPIC.timestamp),
  tool("color-converter", "Color Converter", "颜色转换工具", "converter", "Convert color values between HEX, RGB, and HSL for design and front-end work.", ["color converter", "hex to rgb", "hsl converter", "颜色转换"], ["Enter a HEX, RGB, or HSL color.", "Convert to the other formats.", "Copy the value needed for CSS or design notes."], ["json-format", "case-converter", "url-encode"]),
  tool("url-encode", "URL Encoder Decoder", "URL 编码解码工具", "converter", "Encode and decode URL components, query strings, and copied link fragments.", ["url encode", "url decode", "percent encoding", "URL 编码"], ["Paste text or a URL fragment.", "Choose encode or decode.", "Copy the converted result."], ["url-parser", "base64", "utm-builder"], ARTICLE_BY_TOPIC.utm),
  tool("qr-generator", "QR Code Generator", "二维码生成器", "productivity", "Generate a QR code from text or a URL for sharing and quick access.", ["qr generator", "qr code", "二维码生成"], ["Enter a URL or text.", "Generate the QR code.", "Download or copy the result for sharing."], ["url-encode", "password-generator", "utm-builder"]),
  tool("password-generator", "Password Generator", "随机密码生成器", "productivity", "Generate random passwords with configurable length and character options.", ["password generator", "random password", "secure password", "密码生成"], ["Choose length and character options.", "Generate passwords.", "Copy a suitable password for temporary or account use."], ["uuid-generator", "hash-generator", "qr-generator"]),
  tool("mbti-test", "MBTI Test", "MBTI 性格类型测试", "productivity", "Answer a 44-question MBTI-style test to review four personality preference dimensions.", ["mbti test", "personality test", "16 types", "MBTI 测试"], ["Answer all questions.", "Submit the test.", "Review the type summary and dimension scores."], ["running-pace-calculator", "qr-generator", "text-stats"]),
  tool("running-pace-calculator", "Running Pace Calculator", "跑步配速计算器", "productivity", "Calculate pace, speed, time, and distance for common running scenarios.", ["running pace calculator", "pace converter", "marathon pace", "配速计算"], ["Enter distance and time, pace, or speed.", "Choose the calculation mode.", "Copy the estimated pace, speed, and split times."], ["timezone-converter", "currency-converter", "mbti-test"])
];

const toolsBySlug = new Map(TOOL_DEFINITIONS.map((item) => [item.slug, item]));
const categoriesBySlug = new Map(TOOL_CATEGORIES.map((category) => [category.slug, {
  ...category,
  route: `/tools/${category.slug}`
}]));
const toolDirectoryPages = [
  TOOLS_INDEX_SEO,
  ...Array.from(categoriesBySlug.values()).map((category) => ({
    slug: category.slug,
    route: category.route,
    label: category.label,
    title: category.title,
    description: category.description,
    h1: category.h1,
    summary: category.summary
  }))
];

validateSeoCatalog();

function tool(slug, name, h1, category, description, keywords, howTo, relatedTools, relatedArticles = []) {
  const title = `${name} - Free Online Tool | {{SITE_NAME}}`;
  return {
    slug,
    name,
    category,
    route: `/tools/${slug}`,
    seo: {
      title,
      description,
      h1
    },
    keywords,
    intro: description,
    howTo,
    features: ["Free to use", "No account required", "Works in modern browsers", "Fast focused workflow"],
    faq: [
      {
        question: `What is ${name} used for?`,
        answer: description
      },
      {
        question: `When should I use ${name}?`,
        answer: `Use ${name} when you need a quick, focused way to ${description.charAt(0).toLowerCase()}${description.slice(1)}`
      },
      ...COMMON_FAQS.map((faq) => ({
        question: faq.question(name),
        answer: faq.answer(name)
      }))
    ],
    relatedTools,
    relatedArticles
  };
}

function getToolBySlug(slug) {
  return toolsBySlug.get(slug) || null;
}

function getToolByRoute(route) {
  return route && route.startsWith("/tools/") ? getToolBySlug(route.slice("/tools/".length)) : null;
}

function getCategoryBySlug(slug) {
  return categoriesBySlug.get(slug) || null;
}

function getCategoryByRoute(route) {
  return route && route.startsWith("/tools/") ? getCategoryBySlug(route.slice("/tools/".length)) : null;
}

function getToolsByCategory(categorySlug) {
  return TOOL_DEFINITIONS.filter((item) => item.category === categorySlug);
}

function getToolsIndexPage() {
  return TOOLS_INDEX_SEO;
}

function getToolDirectoryPageByRoute(route) {
  return toolDirectoryPages.find((page) => page.route === route) || null;
}

function getToolCatalogForClient() {
  return Array.from(categoriesBySlug.values()).map((category) => ({
    id: category.slug,
    title: category.label,
    href: category.route,
    items: getToolsByCategory(category.slug).map((item) => ({
      label: item.seo.h1,
      href: item.route,
      keywords: item.keywords
    }))
  }));
}

function validateSeoCatalog() {
  const expected = new Set(EXPECTED_TOOL_SLUGS);
  const categorySlugs = new Set(TOOL_CATEGORIES.map((category) => category.slug));
  const seen = new Set();
  const errors = [];

  if (TOOL_DEFINITIONS.length !== 30) {
    errors.push(`Expected 30 tools, found ${TOOL_DEFINITIONS.length}.`);
  }

  for (const slug of EXPECTED_TOOL_SLUGS) {
    if (!toolsBySlug.has(slug)) errors.push(`Missing tool slug: ${slug}.`);
  }

  for (const item of TOOL_DEFINITIONS) {
    if (seen.has(item.slug)) errors.push(`Duplicate tool slug: ${item.slug}.`);
    seen.add(item.slug);
    if (!expected.has(item.slug)) errors.push(`Unexpected tool slug: ${item.slug}.`);
    if (!categorySlugs.has(item.category)) errors.push(`Invalid category for ${item.slug}: ${item.category}.`);
    if (!item.seo.title || !item.seo.description || !item.seo.h1) errors.push(`Incomplete SEO fields for ${item.slug}.`);
    if (!Array.isArray(item.keywords) || item.keywords.length === 0) errors.push(`Missing keywords for ${item.slug}.`);
    if (!Array.isArray(item.howTo) || item.howTo.length < 3) errors.push(`Missing how-to steps for ${item.slug}.`);
    if (!Array.isArray(item.faq) || item.faq.length < 5 || item.faq.some((faq) => !faq.question || !faq.answer)) errors.push(`Invalid FAQ list for ${item.slug}.`);
    if (!Array.isArray(item.relatedTools) || item.relatedTools.length < 3 || item.relatedTools.length > 5) errors.push(`Invalid related tools count for ${item.slug}.`);
    for (const relatedSlug of item.relatedTools || []) {
      if (relatedSlug === item.slug) errors.push(`Self-related tool found for ${item.slug}.`);
      if (!expected.has(relatedSlug)) errors.push(`Unknown related tool ${relatedSlug} for ${item.slug}.`);
    }
    if (!Array.isArray(item.relatedArticles)) errors.push(`Invalid related articles for ${item.slug}.`);
  }

  for (const category of TOOL_CATEGORIES) {
    if (getToolsByCategory(category.slug).length === 0) {
      errors.push(`Empty category: ${category.slug}.`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`Tools SEO catalog validation failed:\n- ${errors.join("\n- ")}`);
  }
}

module.exports = {
  toolCategories: Array.from(categoriesBySlug.values()),
  toolsIndexSeo: TOOLS_INDEX_SEO,
  toolsSeo: TOOL_DEFINITIONS,
  toolDirectoryPages,
  expectedToolSlugs: EXPECTED_TOOL_SLUGS,
  getToolBySlug,
  getToolByRoute,
  getCategoryBySlug,
  getCategoryByRoute,
  getToolsByCategory,
  getToolsIndexPage,
  getToolDirectoryPageByRoute,
  getToolCatalogForClient
};
