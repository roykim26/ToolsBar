initIpTool();

initAdSlots();

const TOOL_GROUPS = window.TOOL_GROUPS || [];

const PRIMARY_NAV_ITEMS = [
  ...TOOL_GROUPS.map((group) => ({
    label: group.title,
    href: group.href || `/tools/${group.id}`,
    category: group.id
  })),
  { label: "文章指南", href: "/articles", match: ["/articles", "/articles/"] },
  { label: "选型测评", href: "/reviews", match: ["/reviews", "/reviews/"] }
];
window.TOOL_GROUPS = TOOL_GROUPS;

function initAdSlots() {
  const slots = Array.from(document.querySelectorAll(".ad-slot"));
  if (!slots.length) return;

  const mediaTags = new Set(["IFRAME", "OBJECT", "EMBED", "VIDEO", "CANVAS"]);
  const ignoredTags = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"]);
  const checkDelays = [1200, 3000, 8000, 12000];

  const isVisibleBox = (node) => {
    const style = window.getComputedStyle(node);
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) {
      return false;
    }
    const rect = node.getBoundingClientRect();
    return rect.width > 20 && rect.height > 20;
  };

  const hasAdContent = (slot) => {
    const nodes = Array.from(slot.querySelectorAll("*")).filter((node) => {
      return !node.classList.contains("ad-slot-label") && !ignoredTags.has(node.tagName);
    });

    return nodes.some((node) => {
      if (node.tagName === "IMG") {
        return node.complete && node.naturalWidth > 0 && isVisibleBox(node);
      }
      if (mediaTags.has(node.tagName)) {
        return isVisibleBox(node);
      }
      return isVisibleBox(node) && node.textContent.trim().length > 0;
    });
  };

  const setSlotState = (slot) => {
    const wrapper = slot.closest(".ad-slot-wrapper");
    const collapsed = !hasAdContent(slot);
    slot.classList.toggle("ad-slot-collapsed", collapsed);
    wrapper?.classList.toggle("ad-slot-collapsed", collapsed);
  };

  slots.forEach((slot) => {
    const observer = new MutationObserver(() => setSlotState(slot));
    observer.observe(slot, { childList: true, subtree: true, characterData: true, attributes: true });
    window.addEventListener("load", () => setSlotState(slot), { once: true });
    checkDelays.forEach((delay) => window.setTimeout(() => setSlotState(slot), delay));
  });
}

initSiteNavigation();
initBreadcrumbs();
initReviewTocScroll();
window.addEventListener("DOMContentLoaded", syncHomeCategoryFromLocation);
initMobileActionToolbars();

initRecentToolTracking();
initToolFavorites();
initHomeEntryTracking();
init51laButtonTracking();
initPromotionTracking();

const LA51_WATCH_BUTTONS = new Set([
  "开始诊断",
  "开始处理",
  "开始测试",
  "开始检测",
  "开始分组",
  "开始替换",
  "开始统计",
  "重新测试",
  "重新开始",
  "提交",
  "查询",
  "查询本机IP",
  "查询状态码",
  "生成",
  "生成链接",
  "生成UUID",
  "生成哈希",
  "生成换算表",
  "下载",
  "下载 PNG",
  "下载文件",
  "解析",
  "提取参数",
  "格式化",
  "格式化代码",
  "压缩",
  "转换",
  "换算",
  "计算子网",
  "检测证书",
  "校验",
  "复制",
  "复制结果",
  "复制 CSV",
  "复制 JSON",
  "复制毫秒",
  "复制图片",
  "复制文本"
]);

function init51laButtonTracking() {
  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("button");
    if (!button) return;

    const buttonText = (button.innerText || button.value || "").trim();
    if (!LA51_WATCH_BUTTONS.has(buttonText)) return;

    const eventData = {
      button_text: buttonText,
      // 只上报路径：查询串可能带用户输入（如 ?ip=、?domain=），51la 会把整段 URL 入库。
      page_url: window.location.origin + window.location.pathname
    };

    if (window.LA && typeof window.LA.track === "function") {
      window.LA.track("btn_click", eventData);
      return;
    }

    // 兼容旧版 51la 队列写法；SDK 尚未加载时也不会丢失点击。
    window._51la = window._51la || [];
    window._51la.push(["trackEvent", "btn_click", "页面按钮点击", eventData]);
  });
}

function initPromotionTracking() {
  const placements = Array.from(document.querySelectorAll("[data-promo-id]"));
  if (!placements.length) return;

  document.addEventListener("click", (event) => {
    const link = event.target.closest?.("a[data-promo-link]");
    if (!link) return;
    trackPromotionEvent("promo_click", link.closest("[data-promo-id]"));
  }, true);

  if (!("IntersectionObserver" in window)) return;
  const seen = new WeakSet();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || seen.has(entry.target)) return;
      seen.add(entry.target);
      observer.unobserve(entry.target);
      trackPromotionEvent("promo_impression", entry.target);
    });
  }, { threshold: 0.5 });
  placements.forEach((node) => observer.observe(node));
}

// 推广位只上报版位、设备、厂商与相关性，不携带查询到的域名或 IP。
function trackPromotionEvent(action, placement) {
  const promoId = placement?.dataset?.promoId || "";
  if (!/^[a-z0-9-]{1,40}$/.test(promoId)) return;

  const detail = {
    placement: promoId,
    device: window.matchMedia("(max-width: 620px)").matches ? "mobile" : "desktop",
    vendor: placement.dataset.promoVendor || "unknown",
    relevance: placement.dataset.promoRelevance || "unknown"
  };

  window._hmt = window._hmt || [];
  if (typeof window._hmt.push === "function") {
    window._hmt.push(["_trackEvent", "promotion", action, `${promoId}|${detail.device}|${detail.relevance}`, 1]);
  }
  if (window.LA && typeof window.LA.track === "function") {
    window.LA.track(action, detail);
  }
  window.dispatchEvent(new CustomEvent("toolsbar:promotion-event", { detail }));
}

function initHomeEntryTracking() {
  if (window.location.pathname !== "/") return;
  document.addEventListener("click", (event) => {
    const link = event.target.closest?.("a[data-home-entry]");
    const entry = link?.dataset.homeEntry;
    if (!entry || !/^[a-z][a-z0-9-]*$/.test(entry)) return;
    window._hmt = window._hmt || [];
    window._hmt.push(["_trackEvent", "home_entry", "click", entry, 1]);
    window.dispatchEvent(new CustomEvent("toolsbar:home-entry", { detail: { entry } }));
  });
}

function initRecentToolTracking() {
  const currentTool = getCurrentTool(normalizePath(window.location.pathname));
  if (currentTool?.href) {
    saveToolPath(currentTool.href);
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest?.('a[href^="/tools/"]');
    if (!link) return;
    saveToolPath(link.getAttribute("href"));
  });
}

function saveToolPath(path) {
  if (!path) return;
  try {
    const storageKey = "tHubRecentTools";
    const recent = JSON.parse(localStorage.getItem(storageKey) || "[]");
    localStorage.setItem(storageKey, JSON.stringify([path, ...recent.filter((item) => item !== path)].slice(0, 4)));
  } catch (error) {
    // 本地存储不可用时不影响工具导航。
  }
}

function initToolFavorites() {
  const buttons = Array.from(document.querySelectorAll("[data-favorite-tool]"));
  if (!buttons.length) return;

  const storageKey = "tHubFavoriteTools";
  let favorites = [];
  try {
    favorites = JSON.parse(localStorage.getItem(storageKey) || "[]");
  } catch (error) {
    favorites = [];
  }

  const sync = () => {
    buttons.forEach((button) => {
      const active = favorites.includes(button.dataset.favoriteTool);
      const label = button.dataset.favoriteLabel || "此工具";
      button.classList.toggle("is-favorited", active);
      button.setAttribute("aria-pressed", String(active));
      button.textContent = active ? `已收藏${label}` : `收藏${label}`;
    });
  };

  buttons.forEach((button) => button.addEventListener("click", () => {
    const path = button.dataset.favoriteTool;
    if (!path) return;
    favorites = favorites.includes(path) ? favorites.filter((item) => item !== path) : [...favorites, path];
    try {
      localStorage.setItem(storageKey, JSON.stringify(favorites));
      trackToolEvent("tool_favorite", path);
    } catch (error) {
      return;
    }
    sync();
  }));

  sync();
}

function trackToolEvent(action, label) {
  const operation = normalizeAnalyticsOperation(label);
  const toolSlug = window.location.pathname.match(/^\/tools\/([a-z0-9-]+)\/?$/)?.[1]
    || (/^\/ip(?:\/|$)/.test(window.location.pathname) ? "ip-lookup" : "");
  if (toolSlug && window.ToolsBar?.initTool) {
    window.ToolsBar.initTool({ slug: toolSlug }).track(action, { operation });
  }
  window._hmt = window._hmt || [];
  window._hmt.push(["_trackEvent", "tool_engagement", action, operation]);
}

function normalizeAnalyticsOperation(value) {
  const text = String(value || "");
  try {
    const url = new URL(text, window.location.origin);
    if (url.origin === window.location.origin) {
      return url.pathname.match(/^\/tools\/([a-z0-9-]+)/)?.[1]
        || url.pathname.match(/^\/articles\/([a-z0-9-]+)/)?.[1]
        || url.pathname;
    }
  } catch (error) {
    // Fall through to a short fixed operation label.
  }
  return text.replace(/[^a-z0-9_-]/gi, "_").slice(0, 40);
}

function trackQueryEvent(status, operation = "lookup") {
  if (window.ToolsBar?.trackQueryEvent) {
    window.ToolsBar.trackQueryEvent(status, operation);
    return;
  }

  const toolSlug = window.location.pathname.match(/^\/tools\/([a-z0-9-]+)\/?$/)?.[1]
    || (/^\/ip(?:\/|$)/.test(window.location.pathname) ? "ip-lookup" : "");
  if (!toolSlug || !["success", "error"].includes(status)) return;
  window._hmt = window._hmt || [];
  window._hmt.push(["_trackEvent", "tool_query", status, toolSlug, 1]);
}

function initSiteNavigation() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const currentPath = normalizePath(window.location.pathname);
  const currentCategory = getCurrentCategory(currentPath);

  const primaryNav = header.querySelector(".primary-nav");
  if (primaryNav) {
    primaryNav.setAttribute("aria-label", "工具分类导航");
    primaryNav.replaceChildren(...PRIMARY_NAV_ITEMS.map((item) => createNavLink(item, currentPath, currentCategory)));
  }

  const navMenu = header.querySelector(".nav-menu");
  if (navMenu) {
    const summary = navMenu.querySelector("summary");
    if (summary) {
      summary.textContent = "全部工具";
    }

    const panel = navMenu.querySelector(".menu-panel");
    if (panel) {
      panel.setAttribute("aria-label", "工具分类菜单");
      const panelHead = document.createElement("div");
      panelHead.className = "menu-panel-head";

      const panelTitle = document.createElement("strong");
      panelTitle.textContent = "查找工具";

      const searchLabel = document.createElement("label");
      searchLabel.className = "menu-search";
      searchLabel.setAttribute("for", "globalToolSearch");

      const searchInput = document.createElement("input");
      searchInput.id = "globalToolSearch";
      searchInput.type = "search";
      searchInput.placeholder = "搜索 JSON、IP、时间戳……";
      searchInput.autocomplete = "off";
      searchInput.setAttribute("aria-label", "搜索全部工具");
      searchLabel.appendChild(searchInput);
      panelHead.append(panelTitle, searchLabel);

      const groups = document.createElement("div");
      groups.className = "menu-groups";
      groups.append(...TOOL_GROUPS.map((group) => createMenuSection(group, currentPath)));

      const emptyState = document.createElement("p");
      emptyState.className = "menu-empty";
      emptyState.textContent = "没有找到匹配的工具";
      emptyState.hidden = true;

      panel.replaceChildren(panelHead, groups, emptyState);
      setupToolMenuSearch(searchInput, groups, emptyState);

      const headerSearch = document.createElement("button");
      headerSearch.type = "button";
      headerSearch.className = "header-search-trigger";
      headerSearch.setAttribute("aria-label", "搜索工具");
      headerSearch.textContent = "搜索工具";
      header.querySelector(".header-actions")?.insertBefore(headerSearch, navMenu);

      headerSearch.addEventListener("click", (event) => {
        event.stopPropagation();
        navMenu.open = true;
        window.requestAnimationFrame(() => searchInput.focus());
      });

      document.addEventListener("keydown", (event) => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
          event.preventDefault();
          navMenu.open = true;
          window.requestAnimationFrame(() => searchInput.focus());
        }
      });
    }

    setupNavMenuClose(navMenu);
  }

  const aboutLink = header.querySelector(".about-link");
  if (aboutLink) {
    aboutLink.textContent = "关于本站";
    aboutLink.href = "/about";
  }
}

function getCurrentTool(currentPath) {
  for (const group of TOOL_GROUPS) {
    for (const item of group.items) {
      const matches = item.match || [item.href];
      const matched = matches.some((match) => match.endsWith("/") ? currentPath.startsWith(match) : currentPath === normalizePath(match));
      if (matched) return { ...item, category: group.id, categoryLabel: group.title };
    }
  }
  return null;
}

function getCurrentCategory(currentPath) {
  const tool = getCurrentTool(currentPath);
  if (tool) return tool.category;
  const categoryPage = TOOL_GROUPS.find((group) => normalizePath(group.href || `/tools/${group.id}`) === currentPath);
  if (categoryPage) return categoryPage.id;
  if (currentPath !== "/") return "";
  const category = new URLSearchParams(window.location.search).get("category") || "";
  return TOOL_GROUPS.some((group) => group.id === category) ? category : "";
}

function getCategoryHref(category) {
  const group = TOOL_GROUPS.find((item) => item.id === category);
  return group?.href || `/tools/${category}`;
}

function syncHomeCategoryFromLocation() {
  if (normalizePath(window.location.pathname) !== "/") return;
  const category = getCurrentCategory("/");
  if (!category) return;
  document.querySelector(`[data-tool-filter="${category}"]`)?.click();
}

function initBreadcrumbs() {
  const header = document.querySelector(".site-header");
  const currentPath = normalizePath(window.location.pathname);
  if (!header || currentPath === "/" || document.querySelector(".site-breadcrumbs")) return;

  const staticPages = {
    "/about": "关于本站",
    "/privacy": "隐私政策",
    "/disclaimer": "免责声明",
    "/editorial-policy": "内容方针",
    "/topics/domain-dns": "域名与 DNS",
    "/topics/developer-debug": "开发调试",
    "/topics/website-operations": "网站运营"
  };
  const tool = getCurrentTool(currentPath);
  const categoryPage = TOOL_GROUPS.find((group) => normalizePath(group.href || getCategoryHref(group.id)) === currentPath);
  const crumbs = [{ label: "首页", href: "/" }];

  if (currentPath === "/tools") {
    crumbs.push({ label: "全部工具" });
  } else if (categoryPage) {
    crumbs.push({ label: "全部工具", href: "/tools" });
    crumbs.push({ label: categoryPage.title });
  } else if (tool) {
    crumbs.push({ label: tool.categoryLabel, href: getCategoryHref(tool.category) });
    crumbs.push({ label: tool.label });
  } else {
    crumbs.push({ label: staticPages[currentPath] || "页面未找到" });
  }

  const nav = document.createElement("nav");
  nav.className = "site-breadcrumbs";
  nav.setAttribute("aria-label", "面包屑");
  const list = document.createElement("ol");
  list.className = "section";

  crumbs.forEach((crumb, index) => {
    const item = document.createElement("li");
    if (crumb.href) {
      const link = document.createElement("a");
      link.href = crumb.href;
      link.textContent = crumb.label;
      item.appendChild(link);
    } else {
      const current = document.createElement("span");
      current.textContent = crumb.label;
      current.setAttribute("aria-current", "page");
      item.appendChild(current);
    }
    if (index > 0) item.classList.add("has-separator");
    list.appendChild(item);
  });

  nav.appendChild(list);
  header.insertAdjacentElement("afterend", nav);
}

function initReviewTocScroll() {
  const toc = document.querySelector(".review-toc");
  if (!toc || !toc.offsetParent) return;
  const items = new Map();
  Array.from(toc.querySelectorAll('a[href^="#"]')).forEach((link) => {
    const id = decodeURIComponent(link.hash.slice(1));
    const item = link.closest("li");
    if (id && item && !items.has(id)) items.set(id, item);
  });
  const sections = Array.from(items.keys(), (id) => document.getElementById(id)).filter(Boolean);
  if (!sections.length) return;

  const pickActive = () => {
    // 阅读线（视口上部 1/3）：当前正文小节越过此线即高亮；须大于锚点落地位 scroll-margin-top(96px)
    let current = null;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= 260) current = section;
      else break;
    }
    if (!current) current = sections[0];
    items.forEach((item, id) => item.classList.toggle("is-active", id === current.id));
  };
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      pickActive();
    });
  }, { passive: true });
  pickActive();
}

function createNavLink(item, currentPath, currentCategory = "") {
  const link = document.createElement("a");
  link.href = item.href;
  link.textContent = item.label;
  if (isCurrentNavItem(item, currentPath, currentCategory)) {
    link.className = "active";
    link.setAttribute("aria-current", item.category ? "true" : "page");
  }
  return link;
}

function createMenuSection(group, currentPath) {
  const section = document.createElement("section");
  section.dataset.group = group.id;
  const heading = document.createElement("div");
  heading.className = "menu-group-heading";
  const title = document.createElement("h2");
  title.textContent = group.title;
  const count = document.createElement("small");
  count.textContent = String(group.items.length);
  heading.append(title, count);
  section.appendChild(heading);

  for (const item of group.items) {
    if (item.href) {
      section.appendChild(createNavLink(item, currentPath));
    } else {
      const disabled = document.createElement("span");
      disabled.textContent = item.label;
      section.appendChild(disabled);
    }
  }

  return section;
}

function setupToolMenuSearch(input, groups, emptyState) {
  input.addEventListener("input", () => {
    const query = input.value.trim().toLowerCase();
    let visibleCount = 0;

    for (const section of groups.querySelectorAll("section")) {
      let sectionCount = 0;
      for (const item of section.querySelectorAll("a")) {
        const matched = !query || item.textContent.toLowerCase().includes(query);
        item.hidden = !matched;
        if (matched) sectionCount += 1;
      }
      section.hidden = sectionCount === 0;
      visibleCount += sectionCount;
    }

    emptyState.hidden = visibleCount > 0;
  });
}

function setupNavMenuClose(navMenu) {
  if (navMenu.dataset.closeReady === "true") return;
  navMenu.dataset.closeReady = "true";

  document.addEventListener("click", (event) => {
    if (navMenu.open && !navMenu.contains(event.target)) {
      navMenu.open = false;
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu.open) {
      navMenu.open = false;
      navMenu.querySelector("summary")?.focus();
    }
  });

  navMenu.addEventListener("click", (event) => {
    if (event.target.closest(".menu-panel a")) {
      navMenu.open = false;
    }
  });

  navMenu.addEventListener("toggle", () => {
    const mobileOpen = navMenu.open && window.matchMedia("(max-width: 760px)").matches;
    document.body.classList.toggle("nav-open", mobileOpen);
    navMenu.querySelector("summary")?.setAttribute("aria-label", navMenu.open ? "关闭工具菜单" : "打开工具菜单");
    if (navMenu.open) {
      document.querySelectorAll(".mobile-action-overflow.is-open, .mobile-actions-backdrop.is-open").forEach((item) => item.classList.remove("is-open"));
      document.querySelectorAll('.mobile-action-more[aria-expanded="true"]').forEach((button) => {
        button.setAttribute("aria-expanded", "false");
        button.textContent = "更多";
      });
    }
  });
}

function initMobileActionToolbars() {
  const toolbars = document.querySelectorAll(".json-workbench > .json-toolbar, .tool-app-actions, .workbench-v2 .utm-actions");

  toolbars.forEach((toolbar, index) => {
    const buttons = Array.from(toolbar.children).filter((node) => node.tagName === "BUTTON");
    if (buttons.length < 4 || toolbar.dataset.mobileEnhanced === "true") return;

    toolbar.dataset.mobileEnhanced = "true";
    toolbar.classList.add("is-mobile-enhanced");

    const overflow = document.createElement("div");
    overflow.id = `mobileActionOverflow${index}`;
    overflow.className = "mobile-action-overflow";
    overflow.setAttribute("aria-label", "更多操作");
    buttons.slice(2).forEach((button) => overflow.appendChild(button));

    const moreButton = document.createElement("button");
    moreButton.type = "button";
    moreButton.className = "mobile-action-more secondary-button";
    moreButton.textContent = "更多";
    moreButton.setAttribute("aria-expanded", "false");
    moreButton.setAttribute("aria-controls", overflow.id);

    const backdrop = document.createElement("button");
    backdrop.type = "button";
    backdrop.className = "mobile-actions-backdrop";
    backdrop.setAttribute("aria-label", "关闭更多操作");

    toolbar.append(overflow, moreButton);
    toolbar.before(backdrop);

    const closeOverflow = () => {
      overflow.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      moreButton.setAttribute("aria-expanded", "false");
      moreButton.textContent = "更多";
    };

    moreButton.addEventListener("click", () => {
      const willOpen = !overflow.classList.contains("is-open");
      closeOverflow();
      if (willOpen) {
        overflow.classList.add("is-open");
        backdrop.classList.add("is-open");
        moreButton.setAttribute("aria-expanded", "true");
        moreButton.textContent = "收起";
      }
    });
    backdrop.addEventListener("click", closeOverflow);
    overflow.addEventListener("click", (event) => {
      if (event.target.closest("button")) closeOverflow();
    });
    window.addEventListener("resize", closeOverflow, { passive: true });
  });
}

function normalizePath(pathname) {
  return pathname.replace(/\/+$/, "") || "/";
}

function isCurrentNavItem(item, currentPath, currentCategory = "") {
  if (item.category) return item.category === currentCategory;
  const matches = item.match || [item.href];
  return matches.some((match) => {
    if (match.endsWith("/")) {
      return currentPath.startsWith(match);
    }
    return currentPath === normalizePath(match);
  });
}

function initIpTool() {
const form = document.querySelector("#ipLookupForm");
if (!form) return;
const input = document.querySelector("#ipInput");
const resultBox = document.querySelector("#resultBox");
const resultPromotion = document.querySelector("#ipResultPromotion");
const errorBox = document.querySelector("#errorBox");
const resultExplanation = document.querySelector("#resultExplanation");
const resultExplanationText = document.querySelector("#resultExplanationText");
const button = form.querySelector("button");
const myIpValue = document.querySelector("#myIpValue");
const myIpLocation = document.querySelector("#myIpLocation");
const myIpMeta = document.querySelector("#myIpMeta");
const currentIpCopyButton = document.querySelector("#currentIpCopyButton");
const useMyIpButton = document.querySelector("#useMyIpButton");

let currentIp = "";

trackToolEvent("ip_page_view", "ip_lookup");

const fields = {
  ip: document.querySelector("#resultIp"),
  type: document.querySelector("#resultType"),
  scope: document.querySelector("#resultScope"),
  location: document.querySelector("#resultLocation"),
  country: document.querySelector("#resultCountry"),
  province: document.querySelector("#resultProvince"),
  city: document.querySelector("#resultCity"),
  district: document.querySelector("#resultDistrict"),
  isp: document.querySelector("#resultIsp"),
  reverseDns: document.querySelector("#resultReverseDns"),
  updatedAt: document.querySelector("#resultUpdatedAt"),
  source: document.querySelector("#resultSource")
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  await queryIp(input.value.trim());
});

useMyIpButton.addEventListener("click", async () => {
  if (!currentIp) return;
  input.value = currentIp;
  await queryIp(currentIp);
});

currentIpCopyButton.addEventListener("click", async () => {
  if (!currentIp) return;
  try {
    await navigator.clipboard.writeText(currentIp);
    trackToolEvent("ip_result_copy", "current_ip");
    currentIpCopyButton.textContent = "已复制";
    window.setTimeout(() => {
      currentIpCopyButton.textContent = "复制 IP";
    }, 1600);
  } catch (error) {
    currentIpCopyButton.textContent = "复制失败";
    window.setTimeout(() => {
      currentIpCopyButton.textContent = "复制 IP";
    }, 1600);
  }
});

loadCurrentIp();
loadIpFromQuery();

async function loadCurrentIp() {
  try {
    const response = await fetch("/api/my-ip");
    const payload = await response.json();
    if (!payload.ok || !payload.data?.ip) {
      throw new Error("empty ip");
    }

    currentIp = payload.data.ip;
    myIpValue.textContent = currentIp;
    useMyIpButton.disabled = false;
    currentIpCopyButton.disabled = false;

    if (payload.data.lookup) {
      const lookup = payload.data.lookup;
      const location = [lookup.country, lookup.province, lookup.city]
        .filter((value) => value && value !== "未知" && value !== "不可定位")
        .join(" · ");
      myIpLocation.textContent = location || "暂未查询到当前 IP 的归属地。";
      const meta = [lookup.type, lookup.isp]
        .filter((value) => value && value !== "未知")
        .join(" · ");
      myIpMeta.textContent = meta;
      myIpMeta.hidden = !meta;
    } else {
      myIpLocation.textContent = "暂未查询到当前 IP 的归属地。";
      myIpMeta.hidden = true;
    }
    trackToolEvent("current_ip_loaded", "ip_lookup");
  } catch (error) {
    myIpValue.textContent = "获取失败";
    myIpLocation.textContent = "当前网络暂时无法识别本机 IP。";
    myIpMeta.hidden = true;
    trackToolEvent("current_ip_error", "ip_lookup");
  }
}

// 深链参数是用户输入，读取后立即从地址栏移除：统计 SDK 的页面浏览和 51la 点击事件都会上报完整 URL。
function readAndScrubQueryParams(names) {
  const params = new URLSearchParams(window.location.search);
  const values = {};
  let changed = false;
  for (const name of names) {
    values[name] = (params.get(name) || "").trim();
    if (params.has(name)) {
      params.delete(name);
      changed = true;
    }
  }
  if (changed) {
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
  }
  return values;
}

let ipNavigationContext = { fromDomain: false, domain: "" };

async function loadIpFromQuery() {
  const ipNextActions = window.ToolsBarIpNextActions;
  if (ipNextActions) {
    ipNavigationContext = ipNextActions.getNavigationContext(window.location.search);
  }
  const { ip } = readAndScrubQueryParams(["ip", "domain", "source"]);
  if (!ip) return;
  input.value = ip;
  await queryIp(ip);
}

async function queryIp(ip) {
  setError("");
  resultBox.hidden = true;
  if (resultPromotion) resultPromotion.hidden = true;

  if (!ip) {
    setError("请输入要查询的 IP 地址。");
    input.focus();
    return;
  }

  button.disabled = true;
  button.textContent = "查询中";
  trackToolEvent("tool_submit", "ip_lookup");
  trackToolEvent("ip_query_submit", "ip_lookup");

  try {
    const response = await fetch(`/api/ip-lookup?ip=${encodeURIComponent(ip)}`);
    const payload = await response.json();

    if (!payload.ok) {
      setError(payload.message || "查询失败，请稍后再试。");
      trackQueryEvent("error", "ip_lookup");
      trackToolEvent("ip_query_error", response.status === 429 ? "rate_limited" : response.status >= 500 ? "service_error" : "invalid_input");
      return;
    }

    renderResult(payload.data);
    trackQueryEvent("success", "ip_lookup");
    trackToolEvent("ip_query_success", "ip_lookup");
  } catch (error) {
    setError("网络异常或服务暂不可用，请稍后再试。");
    trackQueryEvent("error", "ip_lookup");
    trackToolEvent("ip_query_error", "network_error");
  } finally {
    button.disabled = false;
    button.textContent = "查询";
  }
}

function renderResult(data) {
  fields.ip.textContent = data.ip;
  fields.type.textContent = data.type;
  fields.scope.textContent = data.scopeLabel || "公网地址";
  fields.location.textContent = data.fullLocation;
  fields.country.textContent = data.country;
  fields.province.textContent = data.province;
  fields.city.textContent = data.city;
  fields.district.textContent = data.district;
  fields.isp.textContent = data.isp;
  fields.reverseDns.textContent = renderReverseDns(data);
  fields.updatedAt.textContent = data.updatedAt || "未知";
  fields.source.textContent = data.source;
  resultBox.hidden = false;
  if (resultPromotion) resultPromotion.hidden = false;

  // The primary lookup result must remain available even if an optional
  // explanation, summary, or follow-up module cannot render.
  try {
    renderIpResultExplanation(data);
    renderHighlightSummary(resultBox, {
      label: "IP 归属地",
      value: data.ip,
      meta: data.fullLocation,
      badge: data.isp
    });
    const ipNextActions = window.ToolsBarIpNextActions;
    const nextActions = ipNextActions
      ? ipNextActions.buildNextActions(data, ipNavigationContext)
      : [];
    renderResultNextActions(resultBox, Array.isArray(nextActions) ? nextActions : []);
  } catch (error) {
    console.warn("IP lookup secondary result UI could not render.", error);
  }
}

function renderIpResultExplanation(data) {
  if (!resultExplanation || !resultExplanationText) return;

  if (data.scope !== "public") {
    resultExplanationText.textContent = "该地址属于内网或保留范围，不能代表当前网络的公网出口，也无法查询真实互联网归属地。";
  } else if (data.type === "IPv6") {
    resultExplanationText.textContent = "该地址是可在公网路由的 IPv6 地址。IP 归属地通常反映运营商或网络出口位置，不代表用户精确物理地址。";
  } else {
    resultExplanationText.textContent = "该地址是可在公网路由的 IPv4 地址。IP 归属地通常反映运营商或网络出口位置，不代表用户精确物理地址。";
  }

  resultExplanation.hidden = false;
}

function renderReverseDns(data) {
  if (data.scope !== "public") return "不适用（非公网地址）";
  if (Array.isArray(data.reverseDns) && data.reverseDns.length) return data.reverseDns.join("、");
  if (data.reverseDnsStatus === "not_found") return "未找到 PTR 记录";
  if (data.reverseDnsStatus === "timeout") return "PTR 查询超时";
  return "未查询到 PTR 记录";
}

function setError(message) {
  errorBox.textContent = message;
  errorBox.hidden = !message;
}

}

initJsonTool();
initUrlTool();
initBase64Tool();
initTimestampTool();
initDnsTool();
initDomainTool();
initUuidTool();
initHashTool();
initUtmTool();
initCurrencyTool();
initPostcodeTool();
initQrTool();
initRegexTool();
initTextDedupeTool();
initPasswordTool();
initColorTool();
initCaseTool();
initJwtTool();
initCronTool();
initUrlParserTool();
initJsonToCsvTool();
initTextStatsTool();
initTimezoneConverterTool();
initUtmAnalyzerTool();
initKeywordGrouperTool();
initBatchReplaceTool();
initCharacterLimitTool();
initRunalyzePaceTool();

// const GENERATE_SUCCESS_MESSAGE = "生成成功，点击“复制”按钮即可一键复制生成结果";

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function runGenerateAction(button, action) {
  const loading = showGenerateLoading(button);
  let success = false;
  try {
    success = Boolean(await action());
  } finally {
    await loading.done();
  }

  // if (success) {
  //   showGenerateSuccessDialog();
  // }

  return success;
}

function showGenerateLoading(button) {
  const loading = document.createElement("div");
  loading.className = "generate-loading-toast";
  loading.setAttribute("role", "status");
  loading.innerHTML = '<span class="generate-spinner" aria-hidden="true"></span><span>生成中</span>';
  document.body.appendChild(loading);

  button?.classList.add("is-generating");
  const startedAt = Date.now();

  return {
    async done() {
      const elapsed = Date.now() - startedAt;
      if (elapsed < 1000) {
        await delay(1000 - elapsed);
      }
      button?.classList.remove("is-generating");
      loading.classList.add("is-hiding");
      setTimeout(() => loading.remove(), 180);
    }
  };
}

// function showGenerateSuccessDialog() {
//   let dialog = document.querySelector("#generateSuccessDialog");
//   if (!dialog) {
//     dialog = document.createElement("div");
//     dialog.id = "generateSuccessDialog";
//     dialog.className = "generate-success-dialog";
//     dialog.innerHTML = `
//       <div class="generate-success-card" role="dialog" aria-modal="true" aria-labelledby="generateSuccessTitle">
//         <button class="generate-success-close" type="button" aria-label="关闭">×</button>
//         <strong id="generateSuccessTitle">生成成功</strong>
//         <p>${GENERATE_SUCCESS_MESSAGE}</p>
//         <button class="generate-success-ok" type="button">知道了</button>
//       </div>
//     `;
//     document.body.appendChild(dialog);
//     dialog.addEventListener("click", (event) => {
//       if (
//         event.target === dialog ||
//         event.target.closest(".generate-success-close") ||
//         event.target.closest(".generate-success-ok")
//       ) {
//         dialog.hidden = true;
//       }
//     });
//   }
//
//   dialog.hidden = false;
// }

function setupCopyButtonState(copyButton, getValue, targets = []) {
  const update = () => {
    copyButton.disabled = !String(getValue() || "").trim();
  };

  for (const target of targets) {
    target?.addEventListener("input", update);
    target?.addEventListener("change", update);
  }

  update();
  return update;
}

function renderHighlightSummary(container, { label, value, meta, badge }) {
  if (!container) return;
  container.querySelector(".highlight-summary-card")?.remove();

  const card = document.createElement("div");
  card.className = "highlight-summary-card";

  const labelNode = document.createElement("span");
  labelNode.className = "highlight-summary-label";
  labelNode.textContent = label;

  const valueNode = document.createElement("strong");
  valueNode.className = "highlight-summary-value";
  valueNode.textContent = value;

  const metaNode = document.createElement("span");
  metaNode.className = "highlight-summary-meta";
  metaNode.textContent = meta || "";

  const badgeNode = document.createElement("span");
  badgeNode.className = "highlight-summary-badge";
  badgeNode.textContent = badge || "";
  badgeNode.hidden = !badge;

  card.append(labelNode, valueNode, metaNode, badgeNode);
  const anchor = container.querySelector(":scope > .result-facts, :scope > .dns-table-wrap, :scope > .editor-shell, :scope > textarea, .dns-table-wrap, .editor-shell, textarea");
  container.insertBefore(card, anchor || null);
}

function clearHighlightSummary(container) {
  container?.querySelector(".highlight-summary-card")?.remove();
}

function renderResultNextActions(container, actions) {
  if (!container) return;
  container.querySelector(".result-next-actions")?.remove();
  const availableActions = actions.filter((item) => item?.href && item?.label);
  if (!availableActions.length) return;

  const section = document.createElement("section");
  section.className = "result-next-actions";
  section.setAttribute("aria-label", "下一步操作");
  const heading = document.createElement("strong");
  heading.textContent = "接下来可以这样做";
  const list = document.createElement("div");

  availableActions.forEach((item) => {
    const link = document.createElement("a");
    link.href = item.href;
    if (item.trackingId) link.dataset.nextAction = item.trackingId;
    const title = document.createElement("span");
    title.textContent = item.label;
    const description = document.createElement("small");
    description.textContent = item.description || "打开相关工具";
    link.append(title, description);
    if (window.location.pathname === "/tools/ip-lookup") {
      link.addEventListener("click", () => {
        const actionId = item.trackingId || "related";
        trackToolEvent("ip_next_action_click", actionId);
        if (item.href.startsWith("/tools/domain-lookup")) trackToolEvent("ip_to_domain_click", "domain_lookup");
        if (item.href.startsWith("/tools/site-check")) trackToolEvent("ip_to_site_check_click", "site_check");
        if (item.href.startsWith("/articles/")) trackToolEvent("ip_article_click", actionId);
      });
    }
    if (!item.trackingId) {
      link.addEventListener("click", () => trackToolEvent("next_action_click", item.href));
    }
    list.appendChild(link);
  });

  section.append(heading, list);
  container.appendChild(section);
}

function initJsonTool() {
  const input = document.querySelector("#jsonInput");
  if (!input) return;

  const formatButton = document.querySelector("#jsonFormatButton");
  const minifyButton = document.querySelector("#jsonMinifyButton");
  const validateButton = document.querySelector("#jsonValidateButton");
  const copyButton = document.querySelector("#jsonCopyButton");
  const clearButton = document.querySelector("#jsonClearButton");
  const sampleButton = document.querySelector("#jsonSampleButton");
  const statusBox = document.querySelector("#jsonStatus");
  const statsBox = document.querySelector("#jsonStats");
  let hasGeneratedJson = false;

  const sampleJson = {
    site: "实用工具吧",
    tool: "JSON 格式化",
    features: ["格式化", "压缩", "校验", "一键复制"],
    active: true,
    updatedAt: "2026-06-27",
    seo: {
      title: "JSON格式化工具",
      path: "/tools/json-format"
    }
  };

  const updateCopyState = setupCopyButtonState(copyButton, () => (hasGeneratedJson ? input.value : ""));

  formatButton.addEventListener("click", () => runGenerateAction(formatButton, () => transformJson("format")));
  minifyButton.addEventListener("click", () => runGenerateAction(minifyButton, () => transformJson("minify")));
  validateButton.addEventListener("click", () => runGenerateAction(validateButton, () => transformJson("validate")));
  clearButton.addEventListener("click", clearJson);
  sampleButton.addEventListener("click", loadSampleJson);
  copyButton.addEventListener("click", copyJson);

  updateStats();
  input.addEventListener("input", () => {
    hasGeneratedJson = false;
    updateStats();
    updateCopyState();
    setStatus("", "");
  });

  function transformJson(mode) {
    const value = input.value.trim();
    if (!value) {
      setStatus("请输入需要处理的 JSON 内容。", "error");
      input.focus();
      return false;
    }

    try {
      const parsed = JSON.parse(value);
      if (mode === "format") {
        input.value = JSON.stringify(parsed, null, 2);
        setStatus("格式化完成，JSON 语法正确。", "success");
      } else if (mode === "minify") {
        input.value = JSON.stringify(parsed);
        setStatus("压缩完成，JSON 语法正确。", "success");
      } else {
        setStatus("校验通过，当前内容是有效 JSON。", "success");
      }
      hasGeneratedJson = true;
      updateStats();
      updateCopyState();
      return true;
    } catch (error) {
      hasGeneratedJson = false;
      updateCopyState();
      const detail = getJsonErrorDetail(error, value);
      setStatus(detail.message, "error");
      if (Number.isInteger(detail.position)) {
        input.focus();
        input.setSelectionRange(detail.position, detail.position + 1);
      }
      return false;
    }
  }

  async function copyJson() {
    if (!input.value.trim()) {
      setStatus("当前没有可复制的 JSON 内容。", "error");
      input.focus();
      return;
    }

    try {
      await navigator.clipboard.writeText(input.value);
      setStatus("已复制到剪贴板。", "success");
    } catch (error) {
      input.select();
      setStatus("复制失败，请手动复制选中的内容。", "error");
    }
  }

  function clearJson() {
    input.value = "";
    hasGeneratedJson = false;
    updateStats();
    updateCopyState();
    setStatus("已清空编辑区。", "success");
    input.focus();
  }

  function loadSampleJson() {
    input.value = JSON.stringify(sampleJson, null, 2);
    hasGeneratedJson = false;
    updateStats();
    updateCopyState();
    setStatus("已填入示例 JSON。", "success");
    input.focus();
  }

  function updateStats() {
    const value = input.value;
    const lines = value ? value.split(/\r\n|\r|\n/).length : 0;
    statsBox.textContent = `${lines} 行 / ${value.length} 字符`;
  }

  function setStatus(message, type) {
    statusBox.textContent = message;
    statusBox.hidden = !message;
    statusBox.className = type ? `json-status ${type}` : "json-status";
  }
}

function getJsonErrorDetail(error, source) {
  const positionMatch = error.message.match(/position\s+(\d+)/i);
  const lineColumnMatch = error.message.match(/line\s+(\d+)\s+column\s+(\d+)/i);

  if (positionMatch) {
    const position = Number(positionMatch[1]);
    const location = getLineAndColumn(source, position);
    return {
      position,
      message: `JSON 语法错误：${error.message}。位置：第 ${location.line} 行，第 ${location.column} 列。`
    };
  }

  if (lineColumnMatch) {
    return {
      position: null,
      message: `JSON 语法错误：${error.message}。位置：第 ${lineColumnMatch[1]} 行，第 ${lineColumnMatch[2]} 列。`
    };
  }

  return {
    position: null,
    message: `JSON 语法错误：${error.message}。请检查引号、逗号、括号和转义字符。`
  };
}

function getLineAndColumn(source, position) {
  const before = source.slice(0, position);
  const lines = before.split(/\r\n|\r|\n/);
  return {
    line: lines.length,
    column: lines[lines.length - 1].length + 1
  };
}

function initUrlTool() {
  const input = document.querySelector("#urlInput");
  if (!input) return;

  const output = document.querySelector("#urlOutput");
  const encodeComponentButton = document.querySelector("#urlEncodeComponentButton");
  const decodeComponentButton = document.querySelector("#urlDecodeComponentButton");
  const encodeUriButton = document.querySelector("#urlEncodeUriButton");
  const decodeUriButton = document.querySelector("#urlDecodeUriButton");
  const copyButton = document.querySelector("#urlCopyButton");
  const clearButton = document.querySelector("#urlClearButton");
  const sampleButton = document.querySelector("#urlSampleButton");
  const statusBox = document.querySelector("#urlStatus");
  const statsBox = document.querySelector("#urlStats");

  const sampleText = "https://example.com/search?q=JSON 格式化&from=实用工具吧";

  const updateCopyState = setupCopyButtonState(copyButton, () => output.value, [output]);

  encodeComponentButton.addEventListener("click", () => runGenerateAction(encodeComponentButton, () => transformUrl("encodeComponent")));
  decodeComponentButton.addEventListener("click", () => runGenerateAction(decodeComponentButton, () => transformUrl("decodeComponent")));
  encodeUriButton.addEventListener("click", () => runGenerateAction(encodeUriButton, () => transformUrl("encodeUri")));
  decodeUriButton.addEventListener("click", () => runGenerateAction(decodeUriButton, () => transformUrl("decodeUri")));
  copyButton.addEventListener("click", copyUrlResult);
  clearButton.addEventListener("click", clearUrlTool);
  sampleButton.addEventListener("click", loadUrlSample);

  updateUrlStats();
  input.addEventListener("input", () => {
    updateUrlStats();
    updateCopyState();
    setUrlStatus("", "");
  });

  function transformUrl(mode) {
    const value = input.value;
    if (!value) {
      setUrlStatus("请输入需要处理的 URL 或文本。", "error");
      input.focus();
      return false;
    }

    try {
      if (mode === "encodeComponent") {
        output.value = encodeURIComponent(value);
        setUrlStatus("已使用 encodeURIComponent 编码，适合处理查询参数值。", "success");
      } else if (mode === "decodeComponent") {
        output.value = decodeURIComponent(value);
        setUrlStatus("已使用 decodeURIComponent 解码。", "success");
      } else if (mode === "encodeUri") {
        output.value = encodeURI(value);
        setUrlStatus("已使用 encodeURI 编码，适合处理完整 URL。", "success");
      } else {
        output.value = decodeURI(value);
        setUrlStatus("已使用 decodeURI 解码。", "success");
      }
      updateUrlStats();
      updateCopyState();
      return true;
    } catch (error) {
      setUrlStatus("解码失败：内容包含不完整或非法的百分号编码，请检查 % 后面的十六进制字符。", "error");
      output.value = "";
      updateUrlStats();
      updateCopyState();
      return false;
    }
  }

  async function copyUrlResult() {
    const value = output.value;
    if (!value) {
      setUrlStatus("当前没有可复制的内容。", "error");
      input.focus();
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      setUrlStatus("已复制到剪贴板。", "success");
    } catch (error) {
      output.select();
      setUrlStatus("复制失败，请手动复制选中的内容。", "error");
    }
  }

  function clearUrlTool() {
    input.value = "";
    output.value = "";
    updateUrlStats();
    updateCopyState();
    setUrlStatus("已清空输入和结果。", "success");
    input.focus();
  }

  function loadUrlSample() {
    input.value = sampleText;
    output.value = "";
    updateUrlStats();
    updateCopyState();
    setUrlStatus("已填入示例 URL。", "success");
    input.focus();
  }

  function updateUrlStats() {
    statsBox.textContent = `输入 ${input.value.length} 字符 / 结果 ${output.value.length} 字符`;
  }

  function setUrlStatus(message, type) {
    statusBox.textContent = message;
    statusBox.hidden = !message;
    statusBox.className = type ? `json-status ${type}` : "json-status";
  }
}

function initBase64Tool() {
  const input = document.querySelector("#base64Input");
  if (!input) return;

  const output = document.querySelector("#base64Output");
  const encodeButton = document.querySelector("#base64EncodeButton");
  const decodeButton = document.querySelector("#base64DecodeButton");
  const copyButton = document.querySelector("#base64CopyButton");
  const clearButton = document.querySelector("#base64ClearButton");
  const sampleButton = document.querySelector("#base64SampleButton");
  const statusBox = document.querySelector("#base64Status");
  const statsBox = document.querySelector("#base64Stats");

  const sampleText = "实用工具吧 文本工具：JSON、URL、Base64";

  const updateCopyState = setupCopyButtonState(copyButton, () => output.value, [output]);

  encodeButton.addEventListener("click", () => runGenerateAction(encodeButton, encodeBase64));
  decodeButton.addEventListener("click", () => runGenerateAction(decodeButton, decodeBase64));
  copyButton.addEventListener("click", copyBase64Result);
  clearButton.addEventListener("click", clearBase64Tool);
  sampleButton.addEventListener("click", loadBase64Sample);

  updateBase64Stats();
  input.addEventListener("input", () => {
    updateBase64Stats();
    updateCopyState();
    setBase64Status("", "");
  });

  function encodeBase64() {
    if (!input.value) {
      setBase64Status("请输入需要编码的文本。", "error");
      input.focus();
      return false;
    }

    try {
      output.value = bytesToBase64(new TextEncoder().encode(input.value));
      updateBase64Stats();
      updateCopyState();
      setBase64Status("Base64 编码完成。", "success");
      return true;
    } catch (error) {
      output.value = "";
      updateBase64Stats();
      updateCopyState();
      setBase64Status("编码失败，请检查输入内容。", "error");
      return false;
    }
  }

  function decodeBase64() {
    const value = input.value.trim();
    if (!value) {
      setBase64Status("请输入需要解码的 Base64 内容。", "error");
      input.focus();
      return false;
    }

    try {
      output.value = new TextDecoder("utf-8", { fatal: true }).decode(base64ToBytes(value));
      updateBase64Stats();
      updateCopyState();
      setBase64Status("Base64 解码完成。", "success");
      return true;
    } catch (error) {
      output.value = "";
      updateBase64Stats();
      updateCopyState();
      setBase64Status("解码失败：请输入合法的 Base64 内容，或确认原文是 UTF-8 文本。", "error");
      return false;
    }
  }

  async function copyBase64Result() {
    const value = output.value;
    if (!value) {
      setBase64Status("当前没有可复制的内容。", "error");
      input.focus();
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      setBase64Status("已复制到剪贴板。", "success");
    } catch (error) {
      output.select();
      setBase64Status("复制失败，请手动复制选中的内容。", "error");
    }
  }

  function clearBase64Tool() {
    input.value = "";
    output.value = "";
    updateBase64Stats();
    updateCopyState();
    setBase64Status("已清空输入和结果。", "success");
    input.focus();
  }

  function loadBase64Sample() {
    input.value = sampleText;
    output.value = "";
    updateBase64Stats();
    updateCopyState();
    setBase64Status("已填入示例文本。", "success");
    input.focus();
  }

  function updateBase64Stats() {
    statsBox.textContent = `输入 ${input.value.length} 字符 / 结果 ${output.value.length} 字符`;
  }

  function setBase64Status(message, type) {
    statusBox.textContent = message;
    statusBox.hidden = !message;
    statusBox.className = type ? `json-status ${type}` : "json-status";
  }
}

function bytesToBase64(bytes) {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function base64ToBytes(value) {
  const normalized = value.replace(/\s+/g, "");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized) || normalized.length % 4 === 1) {
    throw new Error("invalid base64");
  }

  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function initTimestampTool() {
  const timestampInput = document.querySelector("#timestampInput");
  if (!timestampInput) return;

  const dateTimeInput = document.querySelector("#dateTimeInput");
  const timestampToTimeButton = document.querySelector("#timestampToTimeButton");
  const timeToTimestampButton = document.querySelector("#timeToTimestampButton");
  const nowButton = document.querySelector("#timestampNowButton");
  const copyButton = document.querySelector("#timestampCopyButton");
  const clearButton = document.querySelector("#timestampClearButton");
  const sampleButton = document.querySelector("#timestampSampleButton");
  const statusBox = document.querySelector("#timestampStatus");
  const localTimeValue = document.querySelector("#timestampLocalTime");
  const utcTimeValue = document.querySelector("#timestampUtcTime");
  const secondsValue = document.querySelector("#timestampSeconds");
  const millisecondsValue = document.querySelector("#timestampMilliseconds");
  const isoValue = document.querySelector("#timestampIso");

  let lastCopyValue = "";
  const updateCopyState = setupCopyButtonState(copyButton, () => lastCopyValue);

  timestampToTimeButton.addEventListener("click", () => runGenerateAction(timestampToTimeButton, renderFromTimestamp));
  timeToTimestampButton.addEventListener("click", () => runGenerateAction(timeToTimestampButton, renderFromDateTime));
  nowButton.addEventListener("click", () => runGenerateAction(nowButton, renderNow));
  copyButton.addEventListener("click", copyTimestampResult);
  clearButton.addEventListener("click", clearTimestampTool);
  sampleButton.addEventListener("click", loadTimestampSample);

  renderDate(new Date(), "已显示当前时间。");

  function renderFromTimestamp() {
    const rawValue = timestampInput.value.trim();
    if (!rawValue) {
      setTimestampStatus("请输入 10 位秒级或 13 位毫秒级时间戳。", "error");
      timestampInput.focus();
      return false;
    }

    if (!/^-?\d+$/.test(rawValue)) {
      setTimestampStatus("时间戳只能包含数字，可以带负号。", "error");
      timestampInput.focus();
      return false;
    }

    const numericValue = Number(rawValue);
    if (!Number.isSafeInteger(numericValue)) {
      setTimestampStatus("时间戳数值过大，请检查输入是否完整。", "error");
      timestampInput.focus();
      return false;
    }

    const milliseconds = Math.abs(numericValue) < 10_000_000_000 ? numericValue * 1000 : numericValue;
    const date = new Date(milliseconds);
    if (Number.isNaN(date.getTime())) {
      setTimestampStatus("无法解析该时间戳，请检查输入。", "error");
      timestampInput.focus();
      return false;
    }

    return renderDate(date, "时间戳转换完成。");
  }

  function renderFromDateTime() {
    if (!dateTimeInput.value) {
      setTimestampStatus("请选择或输入日期时间。", "error");
      dateTimeInput.focus();
      return false;
    }

    const date = new Date(dateTimeInput.value);
    if (Number.isNaN(date.getTime())) {
      setTimestampStatus("无法解析该日期时间，请检查输入。", "error");
      dateTimeInput.focus();
      return false;
    }

    return renderDate(date, "日期时间转换完成。");
  }

  function renderNow() {
    return renderDate(new Date(), "已更新为当前时间。");
  }

  async function copyTimestampResult() {
    const value = lastCopyValue || millisecondsValue.textContent;
    if (!value || value === "-") {
      setTimestampStatus("当前没有可复制的转换结果。", "error");
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      setTimestampStatus("已复制毫秒级时间戳到剪贴板。", "success");
    } catch (error) {
      setTimestampStatus("复制失败，请手动复制结果。", "error");
    }
  }

  function clearTimestampTool() {
    timestampInput.value = "";
    dateTimeInput.value = "";
    lastCopyValue = "";
    localTimeValue.textContent = "-";
    utcTimeValue.textContent = "-";
    secondsValue.textContent = "-";
    millisecondsValue.textContent = "-";
    isoValue.textContent = "-";
    clearHighlightSummary(localTimeValue.closest(".result-panel"));
    updateCopyState();
    setTimestampStatus("已清空输入和结果。", "success");
    timestampInput.focus();
  }

  function loadTimestampSample() {
    timestampInput.value = "1719460800";
    renderFromTimestamp();
  }

  function renderDate(date, message) {
    const milliseconds = date.getTime();
    const seconds = Math.floor(milliseconds / 1000);

    timestampInput.value = String(milliseconds);
    dateTimeInput.value = toDateTimeLocalValue(date);
    localTimeValue.textContent = formatLocalDateTime(date);
    utcTimeValue.textContent = date.toUTCString();
    secondsValue.textContent = String(seconds);
    millisecondsValue.textContent = String(milliseconds);
    isoValue.textContent = date.toISOString();
    renderHighlightSummary(localTimeValue.closest(".result-panel"), {
      label: "转换结果",
      value: formatLocalDateTime(date),
      meta: `毫秒级时间戳 ${milliseconds}`,
      badge: "本地时间"
    });
    lastCopyValue = String(milliseconds);
    updateCopyState();
    setTimestampStatus(message, "success");
    return true;
  }

  function setTimestampStatus(message, type) {
    statusBox.textContent = message;
    statusBox.hidden = !message;
    statusBox.className = type ? `json-status ${type}` : "json-status";
  }
}

function toDateTimeLocalValue(date) {
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

function formatLocalDateTime(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function initDnsTool() {
  const form = document.querySelector("#dnsLookupForm");
  if (!form) return;

  const domainInput = document.querySelector("#dnsDomainInput");
  const typeSelect = document.querySelector("#dnsTypeSelect");
  const resultBox = document.querySelector("#dnsResultBox");
  const resultPromotion = document.querySelector("#dnsResultPromotion");
  const errorBox = document.querySelector("#dnsErrorBox");
  const tbody = document.querySelector("#dnsResultBody");
  const resultTitle = document.querySelector("#dnsResultTitle");
  const copyButton = document.querySelector("#dnsCopyButton");
  const mailPolicy = document.querySelector("#dnsMailPolicy");
  const clearButton = document.querySelector("#dnsClearButton");
  const sampleButton = document.querySelector("#dnsSampleButton");
  const submitButton = form.querySelector("button[type='submit']");

  let lastRecordsText = "";
  const updateCopyState = setupCopyButtonState(copyButton, () => lastRecordsText);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    await runGenerateAction(submitButton, queryDns);
  });
  copyButton.addEventListener("click", copyDnsResult);
  clearButton.addEventListener("click", clearDnsTool);
  sampleButton.addEventListener("click", loadDnsSample);

  const presetDomain = readAndScrubQueryParams(["domain"]).domain;
  if (presetDomain) {
    domainInput.value = presetDomain;
    void queryDns();
  }

  async function queryDns() {
    const domain = domainInput.value.trim();
    const type = typeSelect.value;
    setDnsError("");
    resultBox.hidden = true;
    if (resultPromotion) resultPromotion.hidden = true;
    tbody.textContent = "";
    lastRecordsText = "";
    mailPolicy.hidden = true;
    mailPolicy.replaceChildren();
    updateCopyState();

    if (!domain) {
      setDnsError("请输入要查询的域名。");
      domainInput.focus();
      return false;
    }

    submitButton.disabled = true;
    submitButton.textContent = "查询中";
    trackToolEvent("tool_submit", "dns_lookup");

    try {
      const response = await fetch(`/api/dns-lookup?domain=${encodeURIComponent(domain)}&type=${encodeURIComponent(type)}`);
      const payload = await response.json();

      if (!payload.ok) {
        setDnsError(payload.message || "DNS 查询失败，请稍后再试。");
        trackQueryEvent("error", "dns_lookup");
        return false;
      }

      renderDnsResult(payload.data);
      trackQueryEvent("success", "dns_lookup");
      return true;
    } catch (error) {
      setDnsError("网络异常或服务暂不可用，请稍后再试。");
      trackQueryEvent("error", "dns_lookup");
      return false;
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "查询";
    }
  }

  async function copyDnsResult() {
    if (!lastRecordsText) {
      setDnsError("当前没有可复制的 DNS 查询结果。");
      return;
    }

    try {
      await navigator.clipboard.writeText(lastRecordsText);
      setDnsError("");
    } catch (error) {
      setDnsError("复制失败，请手动复制结果。");
    }
  }

  function clearDnsTool() {
    domainInput.value = "";
    typeSelect.value = "A";
    tbody.textContent = "";
    lastRecordsText = "";
    updateCopyState();
    mailPolicy.hidden = true;
    mailPolicy.replaceChildren();
    resultBox.hidden = true;
    if (resultPromotion) resultPromotion.hidden = true;
    setDnsError("");
    domainInput.focus();
  }

  function loadDnsSample() {
    domainInput.value = "example.com";
    typeSelect.value = "A";
    domainInput.focus();
  }

  function renderDnsResult(data) {
    resultTitle.textContent = `${data.domain} 的 ${data.type} 记录`;
    const sourceRecords = data.type === "ALL"
      ? Object.entries(data.records || {}).flatMap(([type, item]) => {
        const records = (item.records || []).map((record) => ({ ...record, type }));
        if (records.length || !["timeout", "error"].includes(item.status)) return records;
        return [{ type, value: "-", diagnosticStatus: item.status }];
      })
      : data.records;
    const rows = sourceRecords.map((record, index) => {
      if (record.diagnosticStatus) {
        return { index: index + 1, type: record.type, value: "-", detail: record.diagnosticStatus === "timeout" ? "查询超时，状态未知" : "查询失败，状态未知" };
      }
      const fields = Object.entries(record)
        .filter(([key, value]) => key !== "value" && key !== "type" && value !== undefined && value !== null && value !== "")
        .map(([key, value]) => `${key}: ${value}`)
        .join(" / ");
      return {
        index: index + 1,
        type: record.type || data.type,
        value: record.value || "-",
        detail: fields || "-"
      };
    });

    if (rows.length > 0) {
      const summary = document.createElement("tr");
      summary.className = "lookup-summary-row";
      summary.innerHTML = `
        <td colspan="3">
          <div class="lookup-summary-card">
            <span class="lookup-summary-label">首条记录</span>
            <strong class="lookup-summary-value">${escapeText(rows[0].value)}</strong>
            <span class="lookup-summary-meta">${escapeText(rows[0].detail)}</span>
            <span class="lookup-summary-badge">${escapeText(rows[0].type)}</span>
          </div>
        </td>
      `;
      tbody.appendChild(summary);
    }

    for (const row of rows) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${escapeText(row.type || row.index)}</td><td>${escapeText(row.value)}</td><td>${escapeText(row.detail)}</td>`;
      tbody.appendChild(tr);
    }

    const policyText = data.type === "ALL" && data.mailPolicy
      ? `\nSPF: ${data.mailPolicy.spf.explanation}\nDMARC: ${data.mailPolicy.dmarc.explanation}`
      : "";
    lastRecordsText = `${rows.map((row) => `${row.type}: ${row.value} ${row.detail}`).join("\n")}${policyText}`.trim();
    if (data.type === "ALL" && data.mailPolicy) {
      mailPolicy.innerHTML = `<strong>邮件策略提示</strong><p>SPF：${escapeText(data.mailPolicy.spf.explanation)}</p><p>DMARC：${escapeText(data.mailPolicy.dmarc.explanation)}</p>`;
      mailPolicy.hidden = false;
    } else {
      mailPolicy.hidden = true;
      mailPolicy.replaceChildren();
    }
    updateCopyState();
    resultBox.hidden = false;
    if (resultPromotion) {
      resultPromotion.dataset.promoRelevance = dnsResultNeedsCloud(data) ? "hit" : "miss";
      resultPromotion.hidden = false;
    }
  }

  function setDnsError(message) {
    errorBox.textContent = message;
    errorBox.hidden = !message;
  }

  // 无记录、查询超时/失败，或记录已指向腾讯云系服务时，把推广位标记为相关。
  function dnsResultNeedsCloud(data) {
    const entries = data.type === "ALL"
      ? Object.values(data.records || {})
      : [{ status: "ok", records: data.records || [] }];
    if (entries.some((item) => item && (item.status === "timeout" || item.status === "error"))) return true;
    const values = entries.flatMap((item) => (item?.records || []).map((record) => record.value));
    if (values.length === 0) return true;
    return values.some((value) => isTencentCloudHost(value));
  }
}

function escapeText(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// 后缀清单与页面正文公开的识别说明保持一致，仅用于判断推广位与本次查询是否相关。
const TENCENT_CLOUD_SUFFIXES = [
  "cdn.dnsv1.com",
  "dsa.dnsv1.com",
  "eo.dnse0.com",
  "eo.dnse3.com",
  "eo.dnse5.com",
  "vedcdnlb.com",
  "myqcloud.com",
  "dnspod.net"
];

function isTencentCloudHost(value) {
  const host = String(value || "").trim().toLowerCase().replace(/\.$/, "");
  return Boolean(host) && TENCENT_CLOUD_SUFFIXES.some((suffix) => host === suffix || host.endsWith(`.${suffix}`));
}

function isTencentCloudRecord(data) {
  for (const type of ["CNAME", "A", "AAAA"]) {
    for (const item of data.records?.[type]?.values || []) {
      const value = typeof item === "string" ? item : item?.value;
      if (isTencentCloudHost(value)) return true;
    }
  }
  return (data.ipLocations || []).some((entry) => /腾讯云/.test(entry.isp || ""));
}

function initDomainTool() {
  const form = document.querySelector("#domainLookupForm");
  if (!form) return;

  const input = document.querySelector("#domainInput");
  const resultBox = document.querySelector("#domainResultBox");
  const resultPromotion = document.querySelector("#domainResultPromotion");
  const errorBox = document.querySelector("#domainErrorBox");
  const title = document.querySelector("#domainResultTitle");
  const tbody = document.querySelector("#domainResultBody");
  const summary = document.querySelector("#domainDiagnosticSummary");
  const comparisonSection = document.querySelector("#domainWwwComparison");
  const comparisonGrid = document.querySelector("#domainWwwComparisonGrid");
  const comparisonExplanation = document.querySelector("#domainWwwComparisonExplanation");
  const copyButton = document.querySelector("#domainCopyButton");
  const clearButton = document.querySelector("#domainClearButton");
  const sampleButton = document.querySelector("#domainSampleButton");
  const submitButton = form.querySelector("button[type='submit']");

  let lastResultText = "";
  const updateCopyState = setupCopyButtonState(copyButton, () => lastResultText);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    await runGenerateAction(submitButton, queryDomain);
  });
  copyButton.addEventListener("click", copyDomainResult);
  clearButton.addEventListener("click", clearDomainTool);
  sampleButton.addEventListener("click", loadDomainSample);

  async function queryDomain() {
    const domain = input.value.trim();
    setDomainError("");
    resultBox.hidden = true;
    if (resultPromotion) resultPromotion.hidden = true;
    tbody.textContent = "";
    comparisonSection.hidden = true;
    lastResultText = "";
    updateCopyState();

    if (!domain) {
      setDomainError("请输入要查询的域名。");
      input.focus();
      return false;
    }

    submitButton.disabled = true;
    submitButton.textContent = "查询中";
    trackToolEvent("tool_submit", "domain_lookup");

    try {
      const response = await fetch(`/api/domain-lookup?domain=${encodeURIComponent(domain)}`);
      const payload = await response.json();

      if (!payload.ok) {
        setDomainError(payload.message || "域名查询失败，请稍后再试。");
        trackQueryEvent("error", "domain_lookup");
        return false;
      }

      renderDomainResult(payload.data);
      trackQueryEvent("success", "domain_lookup");
      return true;
    } catch (error) {
      setDomainError("网络异常或服务暂不可用，请稍后再试。");
      trackQueryEvent("error", "domain_lookup");
      return false;
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "查询";
    }
  }

  async function copyDomainResult() {
    if (!lastResultText) {
      setDomainError("当前没有可复制的域名查询结果。");
      return;
    }

    try {
      await navigator.clipboard.writeText(lastResultText);
      setDomainError("");
    } catch (error) {
      setDomainError("复制失败，请手动复制结果。");
    }
  }

  function clearDomainTool() {
    input.value = "";
    tbody.textContent = "";
    lastResultText = "";
    updateCopyState();
    resultBox.hidden = true;
    if (resultPromotion) resultPromotion.hidden = true;
    setDomainError("");
    input.focus();
  }

  function loadDomainSample() {
    input.value = "example.com";
    input.focus();
  }

  function renderDomainResult(data) {
    title.textContent = `${data.domain} 的域名解析结果`;
    const rows = [];

    for (const type of ["A", "AAAA", "CNAME", "NS", "MX", "TXT", "SOA"]) {
      const record = data.records?.[type];
      for (const item of record?.values || []) {
        const value = formatDomainRecord(item);
        const location = data.ipLocations?.find((entry) => entry.ip === value);
        const detail = location
          ? `${location.type} · ${location.scopeLabel} · ${location.location} / ${location.isp}`
          : type === "CNAME" ? "别名记录"
            : record.status === "ok" ? "DNS 记录"
              : "未查询到记录";
        rows.push({ type, value, detail });
      }
    }

    const primary = rows.find((row) => row.type === "A" || row.type === "AAAA") || rows[0];
    if (primary) {
      const summary = document.createElement("tr");
      summary.className = "lookup-summary-row";
      summary.innerHTML = `
        <td colspan="3">
          <div class="lookup-summary-card">
            <span class="lookup-summary-label">主要解析</span>
            <strong class="lookup-summary-value">${escapeText(primary.value)}</strong>
            <span class="lookup-summary-meta">${escapeText(primary.detail)}</span>
            <span class="lookup-summary-badge">${escapeText(primary.type)}</span>
          </div>
        </td>
      `;
      tbody.appendChild(summary);
    }

    for (const row of rows) {
      const tr = document.createElement("tr");
      const ipLink = row.type === "A" || row.type === "AAAA"
        ? `<a class="result-inline-link" href="/tools/ip-lookup?ip=${encodeURIComponent(row.value)}&source=domain&domain=${encodeURIComponent(data.domain)}">${escapeText(row.value)}</a>`
        : escapeText(row.value);
      tr.innerHTML = `<td>${escapeText(row.type)}</td><td>${ipLink}</td><td>${escapeText(row.detail)}</td>`;
      tbody.appendChild(tr);
    }

    const moduleText = [
      `HTTPS: ${data.http?.status === "ok" ? `HTTP ${data.http.data.statusCode}` : data.http?.error || "未完成"}`,
      `SSL: ${data.ssl?.status === "ok" ? `${data.ssl.data.domainMatches ? "域名匹配" : "域名不匹配"}，剩余 ${data.ssl.data.remainingDays} 天` : data.ssl?.error || "未完成"}`
    ].join("\n");
    lastResultText = `${rows.map((row) => `${row.type}: ${row.value} ${row.detail}`).join("\n")}\n${moduleText}`.trim();
    renderDomainDiagnostics(data);
    renderDomainComparison(data.comparison);
    updateCopyState();
    const primaryIp = rows.find((row) => row.type === "A" || row.type === "AAAA")?.value;
    const nextActions = [
      primaryIp ? { href: `/tools/ip-lookup?ip=${encodeURIComponent(primaryIp)}&source=domain&domain=${encodeURIComponent(data.domain)}`, label: "查询主要 IP 归属地", description: `查看 ${primaryIp} 的地区与运营商` } : null,
      { href: `/tools/dns-lookup?domain=${encodeURIComponent(data.domain)}`, label: "查看完整 DNS 记录", description: "继续检查 A、AAAA、CNAME、MX、TXT 等记录" },
      { href: "/tools/site-check", label: "进行网站综合诊断", description: "需要跨模块排障时，继续检查 DNS、HTTP/HTTPS、SSL 和安全响应头", trackingId: "site-check" }
    ].filter(Boolean);
    renderResultNextActions(resultBox, nextActions);
    resultBox.hidden = false;
    if (resultPromotion) {
      resultPromotion.dataset.promoRelevance = isTencentCloudRecord(data) ? "hit" : "miss";
      resultPromotion.hidden = false;
    }
  }

  function renderDomainDiagnostics(data) {
    summary.replaceChildren();
    const incompleteDns = Object.entries(data.records || {}).filter(([, item]) => ["timeout", "error"].includes(item.status));
    const dnsMeta = incompleteDns.length
      ? `${incompleteDns.map(([type, item]) => `${type} ${item.status === "timeout" ? "超时" : "失败"}`).join("、")}；其他记录保留`
      : "A / AAAA / CNAME / NS / MX / TXT / SOA";
    for (const item of [
      { label: "DNS 记录", value: `${data.recordCount} 条`, meta: dnsMeta },
      { label: "HTTPS", value: data.http?.status === "ok" ? `HTTP ${data.http.data.statusCode}` : data.http?.status === "timeout" ? "检测超时" : "未完成", meta: data.http?.status === "ok" ? `${data.http.data.responseTimeMs} ms` : data.http?.error },
      { label: "SSL 证书", value: data.ssl?.status === "ok" ? (data.ssl.data.domainMatches ? "域名匹配" : "不匹配") : data.ssl?.status === "timeout" ? "检测超时" : "未完成", meta: data.ssl?.status === "ok" ? `剩余 ${data.ssl.data.remainingDays} 天` : data.ssl?.error }
    ]) {
      const card = document.createElement("article");
      card.innerHTML = `<span>${escapeText(item.label)}</span><strong>${escapeText(item.value)}</strong><small>${escapeText(item.meta || "")}</small>`;
      summary.appendChild(card);
    }
  }

  function renderDomainComparison(comparison) {
    comparisonGrid.replaceChildren();
    if (!comparison) {
      comparisonSection.hidden = true;
      return;
    }
    for (const item of [comparison.input, comparison.counterpart]) {
      const card = document.createElement("article");
      const label = document.createElement("span");
      const value = document.createElement("strong");
      const detail = document.createElement("small");
      label.textContent = item.domain.startsWith("www.") ? "www 域名" : "非 www 域名";
      value.textContent = item.domain;
      const records = ["A", "AAAA", "CNAME"].flatMap((type) => item.byType[type].map((record) => `${type} ${record}`));
      detail.textContent = records.length ? records.join("；") : "本次未返回 A、AAAA 或 CNAME";
      card.append(label, value, detail);
      comparisonGrid.appendChild(card);
    }
    comparisonExplanation.textContent = comparison.explanation;
    comparisonSection.hidden = false;
  }

  function formatDomainRecord(record) {
    if (typeof record === "string") return record;
    if (!record || typeof record !== "object") return String(record || "");
    if (record.type === undefined && record.value) {
      const extras = Object.entries(record)
        .filter(([key]) => key !== "value")
        .map(([key, value]) => `${key}=${value}`)
        .join(" ");
      return extras ? `${record.value} (${extras})` : String(record.value);
    }
    return String(record.value || "");
  }

  function setDomainError(message) {
    errorBox.textContent = message;
    errorBox.hidden = !message;
  }
}

function initUuidTool() {
  const countInput = document.querySelector("#uuidCountInput");
  if (!countInput) return;

  const uppercaseInput = document.querySelector("#uuidUppercaseInput");
  const hyphenInput = document.querySelector("#uuidHyphenInput");
  const output = document.querySelector("#uuidOutput");
  const generateButton = document.querySelector("#uuidGenerateButton");
  const copyButton = document.querySelector("#uuidCopyButton");
  const clearButton = document.querySelector("#uuidClearButton");
  const sampleButton = document.querySelector("#uuidSampleButton");
  const statusBox = document.querySelector("#uuidStatus");
  const updateCopyState = setupCopyButtonState(copyButton, () => output.value, [output]);

  generateButton.addEventListener("click", () => runGenerateAction(generateButton, generateUuids));
  copyButton.addEventListener("click", copyUuids);
  clearButton.addEventListener("click", clearUuids);
  sampleButton.addEventListener("click", loadUuidSample);

  generateUuids();

  function generateUuids() {
    const count = Number(countInput.value);
    if (!Number.isInteger(count) || count < 1 || count > 100) {
      setUuidStatus("生成数量请输入 1 到 100 之间的整数。", "error");
      countInput.focus();
      return false;
    }

    const values = Array.from({ length: count }, () => formatUuid(crypto.randomUUID()));
    output.value = values.join("\n");
    updateCopyState();
    setUuidStatus(`已生成 ${count} 个 UUID。`, "success");
    return true;
  }

  async function copyUuids() {
    if (!output.value.trim()) {
      setUuidStatus("当前没有可复制的 UUID。", "error");
      return;
    }

    try {
      await navigator.clipboard.writeText(output.value);
      setUuidStatus("已复制到剪贴板。", "success");
    } catch (error) {
      output.select();
      setUuidStatus("复制失败，请手动复制选中的内容。", "error");
    }
  }

  function clearUuids() {
    output.value = "";
    updateCopyState();
    setUuidStatus("已清空结果。", "success");
    countInput.focus();
  }

  function loadUuidSample() {
    countInput.value = "5";
    uppercaseInput.checked = false;
    hyphenInput.checked = true;
    generateUuids();
  }

  function formatUuid(value) {
    let result = hyphenInput.checked ? value : value.replaceAll("-", "");
    if (uppercaseInput.checked) {
      result = result.toUpperCase();
    }
    return result;
  }

  function setUuidStatus(message, type) {
    statusBox.textContent = message;
    statusBox.hidden = !message;
    statusBox.className = type ? `json-status ${type}` : "json-status";
  }
}

function initHashTool() {
  const input = document.querySelector("#hashInput");
  if (!input) return;

  const algorithmSelect = document.querySelector("#hashAlgorithmSelect");
  const output = document.querySelector("#hashOutput");
  const generateButton = document.querySelector("#hashGenerateButton");
  const copyButton = document.querySelector("#hashCopyButton");
  const clearButton = document.querySelector("#hashClearButton");
  const sampleButton = document.querySelector("#hashSampleButton");
  const uppercaseInput = document.querySelector("#hashUppercaseInput");
  const statusBox = document.querySelector("#hashStatus");
  const updateCopyState = setupCopyButtonState(copyButton, () => output.value, [output]);

  generateButton.addEventListener("click", () => runGenerateAction(generateButton, generateHash));
  copyButton.addEventListener("click", copyHash);
  clearButton.addEventListener("click", clearHashTool);
  sampleButton.addEventListener("click", loadHashSample);
  uppercaseInput.addEventListener("change", () => {
    if (output.value) {
      output.value = uppercaseInput.checked ? output.value.toUpperCase() : output.value.toLowerCase();
      renderHashSummary();
    }
  });

  loadHashSample();

  async function generateHash() {
    if (!input.value) {
      setHashStatus("请输入需要计算哈希的文本。", "error");
      input.focus();
      return false;
    }

    try {
      const bytes = new TextEncoder().encode(input.value);
      const digest = await crypto.subtle.digest(algorithmSelect.value, bytes);
      const hash = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
      output.value = uppercaseInput.checked ? hash.toUpperCase() : hash;
      renderHashSummary();
      updateCopyState();
      setHashStatus(`${algorithmSelect.value} 计算完成。`, "success");
      return true;
    } catch (error) {
      output.value = "";
      clearHighlightSummary(output.closest(".editor-shell"));
      updateCopyState();
      setHashStatus("哈希计算失败，请检查浏览器是否支持该算法。", "error");
      return false;
    }
  }

  async function copyHash() {
    if (!output.value.trim()) {
      setHashStatus("当前没有可复制的哈希结果。", "error");
      return;
    }

    try {
      await navigator.clipboard.writeText(output.value);
      setHashStatus("已复制到剪贴板。", "success");
    } catch (error) {
      output.select();
      setHashStatus("复制失败，请手动复制选中的内容。", "error");
    }
  }

  function clearHashTool() {
    input.value = "";
    output.value = "";
    clearHighlightSummary(output.closest(".editor-shell"));
    updateCopyState();
    setHashStatus("已清空输入和结果。", "success");
    input.focus();
  }

  function loadHashSample() {
    input.value = "实用工具吧 hash generator";
    algorithmSelect.value = "SHA-256";
    uppercaseInput.checked = false;
    generateHash();
  }

  function renderHashSummary() {
    renderHighlightSummary(output.closest(".editor-shell"), {
      label: "哈希摘要",
      value: output.value.slice(0, 32),
      meta: output.value.length > 32 ? output.value : `${input.value.length} 字符`,
      badge: algorithmSelect.value
    });
  }

  function setHashStatus(message, type) {
    statusBox.textContent = message;
    statusBox.hidden = !message;
    statusBox.className = type ? `json-status ${type}` : "json-status";
  }
}

function initUtmTool() {
  const baseUrlInput = document.querySelector("#utmBaseUrl");
  if (!baseUrlInput) return;

  const sourceInput = document.querySelector("#utmSource");
  const mediumInput = document.querySelector("#utmMedium");
  const campaignInput = document.querySelector("#utmCampaign");
  const termInput = document.querySelector("#utmTerm");
  const contentInput = document.querySelector("#utmContent");
  const presetSelect = document.querySelector("#utmPresetSelect");
  const output = document.querySelector("#utmOutput");
  const buildButton = document.querySelector("#utmBuildButton");
  const copyButton = document.querySelector("#utmCopyButton");
  const clearButton = document.querySelector("#utmClearButton");
  const sampleButton = document.querySelector("#utmSampleButton");
  const statusBox = document.querySelector("#utmStatus");
  const updateCopyState = setupCopyButtonState(copyButton, () => output.value, [output]);

  const presets = {
    google_cpc: { source: "google", medium: "cpc", campaign: "summer_sale" },
    baidu_cpc: { source: "baidu", medium: "cpc", campaign: "brand_search" },
    wechat_social: { source: "wechat", medium: "social", campaign: "official_account" },
    email_newsletter: { source: "newsletter", medium: "email", campaign: "weekly_digest" },
    xiaohongshu_social: { source: "xiaohongshu", medium: "social", campaign: "kol_launch" }
  };

  buildButton.addEventListener("click", () => runGenerateAction(buildButton, buildUtmUrl));
  copyButton.addEventListener("click", copyUtmUrl);
  clearButton.addEventListener("click", clearUtmTool);
  sampleButton.addEventListener("click", loadUtmSample);
  presetSelect.addEventListener("change", applyUtmPreset);

  loadUtmSample();

  function applyUtmPreset() {
    const preset = presets[presetSelect.value];
    if (!preset) return;

    sourceInput.value = preset.source;
    mediumInput.value = preset.medium;
    campaignInput.value = preset.campaign;
    buildUtmUrl();
  }

  function buildUtmUrl() {
    const baseUrl = baseUrlInput.value.trim();
    if (!baseUrl) {
      setUtmStatus("请输入目标链接。", "error");
      baseUrlInput.focus();
      return false;
    }

    const requiredFields = [
      [sourceInput, "utm_source"],
      [mediumInput, "utm_medium"],
      [campaignInput, "utm_campaign"]
    ];
    const missing = requiredFields.find(([field]) => !field.value.trim());
    if (missing) {
      setUtmStatus(`请填写 ${missing[1]}。`, "error");
      missing[0].focus();
      return false;
    }

    try {
      const url = createUrl(baseUrl);
      appendParam(url, "utm_source", sourceInput.value);
      appendParam(url, "utm_medium", mediumInput.value);
      appendParam(url, "utm_campaign", campaignInput.value);
      appendParam(url, "utm_term", termInput.value);
      appendParam(url, "utm_content", contentInput.value);
      output.value = url.toString();
      updateCopyState();
      setUtmStatus("UTM 链接已生成。", "success");
      return true;
    } catch (error) {
      output.value = "";
      updateCopyState();
      setUtmStatus("目标链接格式不正确，请输入完整 URL 或有效域名。", "error");
      return false;
    }
  }

  async function copyUtmUrl() {
    if (!output.value.trim()) {
      setUtmStatus("当前没有可复制的 UTM 链接。", "error");
      return;
    }

    try {
      await navigator.clipboard.writeText(output.value);
      setUtmStatus("已复制到剪贴板。", "success");
    } catch (error) {
      output.select();
      setUtmStatus("复制失败，请手动复制选中的内容。", "error");
    }
  }

  function clearUtmTool() {
    baseUrlInput.value = "";
    sourceInput.value = "";
    mediumInput.value = "";
    campaignInput.value = "";
    termInput.value = "";
    contentInput.value = "";
    output.value = "";
    presetSelect.value = "";
    updateCopyState();
    setUtmStatus("已清空输入和结果。", "success");
    baseUrlInput.focus();
  }

  function loadUtmSample() {
    baseUrlInput.value = "https://example.com/product?id=1001";
    presetSelect.value = "google_cpc";
    sourceInput.value = "google";
    mediumInput.value = "cpc";
    campaignInput.value = "summer_sale";
    termInput.value = "running shoes";
    contentInput.value = "banner_a";
    buildUtmUrl();
  }

  function createUrl(value) {
    if (/^https?:\/\//i.test(value)) {
      return new URL(value);
    }
    return new URL(`https://${value}`);
  }

  function appendParam(url, key, value) {
    const trimmed = value.trim();
    if (trimmed) {
      url.searchParams.set(key, trimmed);
    } else {
      url.searchParams.delete(key);
    }
  }

  function setUtmStatus(message, type) {
    statusBox.textContent = message;
    statusBox.hidden = !message;
    statusBox.className = type ? `json-status ${type}` : "json-status";
  }
}

function initCurrencyTool() {
  const amountInput = document.querySelector("#currencyAmount");
  if (!amountInput) return;

  const fromSelect = document.querySelector("#currencyFrom");
  const toSelect = document.querySelector("#currencyTo");
  const rateInput = document.querySelector("#currencyRate");
  const rateSource = document.querySelector("#currencyRateSource");
  const rateMeta = document.querySelector("#currencyRateMeta");
  const convertButton = document.querySelector("#currencyConvertButton");
  const swapButton = document.querySelector("#currencySwapButton");
  const copyButton = document.querySelector("#currencyCopyButton");
  const refreshButton = document.querySelector("#currencyRefreshButton");
  const resetButton = document.querySelector("#currencyResetButton");
  const sampleButton = document.querySelector("#currencySampleButton");
  const statusBox = document.querySelector("#currencyStatus");
  const sourceValue = document.querySelector("#currencySourceValue");
  const targetValue = document.querySelector("#currencyTargetValue");
  const rateValue = document.querySelector("#currencyRateValue");
  const reverseRateValue = document.querySelector("#currencyReverseRateValue");

  const currencies = [
    { code: "CNY", name: "人民币", symbol: "¥", usdRate: 7.25 },
    { code: "USD", name: "美元", symbol: "$", usdRate: 1 },
    { code: "EUR", name: "欧元", symbol: "€", usdRate: 0.92 },
    { code: "JPY", name: "日元", symbol: "¥", usdRate: 157 },
    { code: "HKD", name: "港币", symbol: "HK$", usdRate: 7.81 },
    { code: "GBP", name: "英镑", symbol: "£", usdRate: 0.79 },
    { code: "AUD", name: "澳元", symbol: "A$", usdRate: 1.52 },
    { code: "CAD", name: "加元", symbol: "C$", usdRate: 1.37 },
    { code: "SGD", name: "新加坡元", symbol: "S$", usdRate: 1.35 },
    { code: "KRW", name: "韩元", symbol: "₩", usdRate: 1380 },
    { code: "THB", name: "泰铢", symbol: "฿", usdRate: 36.7 }
  ];

  const byCode = new Map(currencies.map((currency) => [currency.code, currency]));
  let liveRates = null;
  let rateProvider = "";
  let rateUpdatedAt = "";
  let rateNextUpdateAt = "";
  let lastResultText = "";
  const updateCopyState = setupCopyButtonState(copyButton, () => lastResultText);

  for (const currency of currencies) {
    const label = `${currency.code} - ${currency.name}`;
    fromSelect.appendChild(new Option(label, currency.code));
    toSelect.appendChild(new Option(label, currency.code));
  }

  amountInput.value = "1000";
  fromSelect.value = "CNY";
  toSelect.value = "USD";
  syncRateInput();
  convertCurrency();
  loadLiveRates();

  convertButton.addEventListener("click", () => runGenerateAction(convertButton, convertCurrency));
  swapButton.addEventListener("click", () => runGenerateAction(swapButton, swapCurrencies));
  copyButton.addEventListener("click", copyCurrencyResult);
  refreshButton.addEventListener("click", () => runGenerateAction(refreshButton, loadLiveRates));
  resetButton.addEventListener("click", () => runGenerateAction(resetButton, resetCurrencyRate));
  sampleButton.addEventListener("click", () => runGenerateAction(sampleButton, loadCurrencySample));
  fromSelect.addEventListener("change", () => {
    syncRateInput();
    convertCurrency();
  });
  toSelect.addEventListener("change", () => {
    syncRateInput();
    convertCurrency();
  });
  amountInput.addEventListener("input", () => {
    lastResultText = "";
    updateCopyState();
    setCurrencyStatus("", "");
  });
  rateInput.addEventListener("input", () => {
    lastResultText = "";
    updateCopyState();
    setCurrencyStatus("", "");
  });

  async function loadLiveRates() {
    refreshButton.disabled = true;
    setCurrencyMeta("正在更新汇率", "正在为你更新今日参考汇率...");

    try {
      const response = await fetch("/api/exchange-rates");
      const payload = await response.json();

      if (!payload.ok && !payload.data) {
        throw new Error(payload.message || "exchange rate api failed");
      }

      applyLiveRates(payload.data);
      syncRateInput();
      convertCurrency();
      const cacheText = payload.data.cached ? "，已为你快速加载" : "";
      setCurrencyStatus(`今日参考汇率已更新${cacheText}。`, "success");
      return true;
    } catch (error) {
      liveRates = null;
      syncRateInput();
      convertCurrency();
      setCurrencyMeta("备用参考汇率", "暂时没有拿到最新汇率，已使用备用汇率继续计算。");
      setCurrencyStatus("最新汇率暂时不可用，已使用备用汇率，你也可以手动调整。", "error");
      return false;
    } finally {
      refreshButton.disabled = false;
    }
  }

  function applyLiveRates(data) {
    liveRates = data?.rates || null;
    rateProvider = data?.provider || "ExchangeRate-API";
    rateUpdatedAt = data?.updatedAt || data?.fetchedAt || "";
    rateNextUpdateAt = data?.nextUpdateAt || "";
    const updatedText = rateUpdatedAt ? `更新时间：${formatRateTime(rateUpdatedAt)}` : "更新时间：刚刚获取";
    const nextText = rateNextUpdateAt ? `；下次更新：${formatRateTime(rateNextUpdateAt)}` : "";
    setCurrencyMeta("今日参考汇率", `${updatedText}${nextText}。付款前请以实际结算页面为准。`);
  }

  function convertCurrency() {
    const amount = Number(amountInput.value);
    const rate = Number(rateInput.value);
    if (!Number.isFinite(amount) || amount < 0) {
      setCurrencyStatus("请输入大于或等于 0 的金额。", "error");
      amountInput.focus();
      return false;
    }

    if (!Number.isFinite(rate) || rate <= 0) {
      setCurrencyStatus("请输入大于 0 的汇率。", "error");
      rateInput.focus();
      return false;
    }

    const from = byCode.get(fromSelect.value);
    const to = byCode.get(toSelect.value);
    const result = amount * rate;
    sourceValue.textContent = formatCurrencyAmount(amount, from);
    targetValue.textContent = formatCurrencyAmount(result, to);
    rateValue.textContent = `1 ${from.code} = ${formatNumber(rate)} ${to.code}`;
    reverseRateValue.textContent = `1 ${to.code} = ${formatNumber(1 / rate)} ${from.code}`;
    renderHighlightSummary(targetValue.closest(".result-panel"), {
      label: "换算结果",
      value: targetValue.textContent,
      meta: `${sourceValue.textContent} · ${rateValue.textContent}`,
      badge: to.code
    });
    lastResultText = `${sourceValue.textContent} = ${targetValue.textContent}\n${rateValue.textContent}\n汇率说明：${rateProvider ? "今日参考汇率" : "备用参考汇率"}`;
    updateCopyState();
    setCurrencyStatus("货币换算完成。结果适合快速估算，付款前请以实际结算汇率为准。", "success");
    return true;
  }

  function swapCurrencies() {
    const currentFrom = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = currentFrom;
    syncRateInput();
    return convertCurrency();
  }

  async function copyCurrencyResult() {
    if (!lastResultText) {
      setCurrencyStatus("当前没有可复制的换算结果。", "error");
      return;
    }

    try {
      await navigator.clipboard.writeText(lastResultText);
      setCurrencyStatus("已复制换算结果到剪贴板。", "success");
    } catch (error) {
      setCurrencyStatus("复制失败，请手动复制结果。", "error");
    }
  }

  function resetCurrencyRate() {
    syncRateInput();
    return convertCurrency();
  }

  function loadCurrencySample() {
    amountInput.value = "1000";
    fromSelect.value = "CNY";
    toSelect.value = "USD";
    syncRateInput();
    return convertCurrency();
  }

  function syncRateInput() {
    rateInput.value = formatInputNumber(getDefaultRate(fromSelect.value, toSelect.value));
  }

  function getDefaultRate(fromCode, toCode) {
    const fromRate = liveRates?.[fromCode] || byCode.get(fromCode).usdRate;
    const toRate = liveRates?.[toCode] || byCode.get(toCode).usdRate;
    return toRate / fromRate;
  }

  function formatCurrencyAmount(value, currency) {
    return `${currency.symbol}${formatNumber(value)} ${currency.code}`;
  }

  function formatNumber(value) {
    const digits = Math.abs(value) >= 100 ? 2 : 6;
    return new Intl.NumberFormat("zh-CN", {
      maximumFractionDigits: digits,
      minimumFractionDigits: 0
    }).format(value);
  }

  function formatInputNumber(value) {
    return Number(value.toFixed(8)).toString();
  }

  function formatRateTime(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }
    return `${formatLocalDateTime(date)}`;
  }

  function setCurrencyMeta(title, detail) {
    rateSource.textContent = title;
    rateMeta.textContent = detail;
  }

  function setCurrencyStatus(message, type) {
    statusBox.textContent = message;
    statusBox.hidden = !message;
    statusBox.className = type ? `json-status ${type}` : "json-status";
  }
}

function initPostcodeTool() {
  const form = document.querySelector("#postcodeLookupForm");
  if (!form) return;

  const input = document.querySelector("#postcodeInput");
  const resultBox = document.querySelector("#postcodeResultBox");
  const errorBox = document.querySelector("#postcodeErrorBox");
  const tbody = document.querySelector("#postcodeResultBody");
  const title = document.querySelector("#postcodeResultTitle");
  const resultMeta = document.querySelector("#postcodeResultMeta");
  const dataCoverage = document.querySelector("#postcodeDataCoverage");
  const dataGeneratedAt = document.querySelector("#postcodeDataGeneratedAt");
  const copyButton = document.querySelector("#postcodeCopyButton");
  const clearButton = document.querySelector("#postcodeClearButton");
  const sampleButton = document.querySelector("#postcodeSampleButton");
  const submitButton = form.querySelector("button[type='submit']");

  let lastResultText = "";
  let postcodeRecords = [];
  let postcodeRecordsPromise = null;
  const updateCopyState = setupCopyButtonState(copyButton, () => lastResultText);

  const exactRecords = [
    ["100000", "北京市", "北京市", "全市常用邮编"],
    ["100010", "北京市 东城区", "北京市", "东城区常用邮编"],
    ["100032", "北京市 西城区", "北京市", "西城区常用邮编"],
    ["100020", "北京市 朝阳区", "北京市", "朝阳区常用邮编"],
    ["100080", "北京市 海淀区", "北京市", "海淀区常用邮编"],
    ["100071", "北京市 丰台区", "北京市", "丰台区常用邮编"],
    ["200000", "上海市", "上海市", "全市常用邮编"],
    ["200001", "上海市 黄浦区", "上海市", "黄浦区常用邮编"],
    ["200030", "上海市 徐汇区", "上海市", "徐汇区常用邮编"],
    ["200120", "上海市 浦东新区", "上海市", "浦东新区常用邮编"],
    ["300000", "天津市", "天津市", "全市常用邮编"],
    ["400000", "重庆市", "重庆市", "全市常用邮编"],
    ["510000", "广东省 广州市", "广东省", "广州市常用邮编"],
    ["518000", "广东省 深圳市", "广东省", "深圳市常用邮编"],
    ["519000", "广东省 珠海市", "广东省", "珠海市常用邮编"],
    ["528000", "广东省 佛山市", "广东省", "佛山市常用邮编"],
    ["310000", "浙江省 杭州市", "浙江省", "杭州市常用邮编"],
    ["315000", "浙江省 宁波市", "浙江省", "宁波市常用邮编"],
    ["325000", "浙江省 温州市", "浙江省", "温州市常用邮编"],
    ["210000", "江苏省 南京市", "江苏省", "南京市常用邮编"],
    ["215000", "江苏省 苏州市", "江苏省", "苏州市常用邮编"],
    ["214000", "江苏省 无锡市", "江苏省", "无锡市常用邮编"],
    ["610000", "四川省 成都市", "四川省", "成都市常用邮编"],
    ["430000", "湖北省 武汉市", "湖北省", "武汉市常用邮编"],
    ["710000", "陕西省 西安市", "陕西省", "西安市常用邮编"],
    ["450000", "河南省 郑州市", "河南省", "郑州市常用邮编"],
    ["410000", "湖南省 长沙市", "湖南省", "长沙市常用邮编"],
    ["330000", "江西省 南昌市", "江西省", "南昌市常用邮编"],
    ["350000", "福建省 福州市", "福建省", "福州市常用邮编"],
    ["361000", "福建省 厦门市", "福建省", "厦门市常用邮编"],
    ["250000", "山东省 济南市", "山东省", "济南市常用邮编"],
    ["266000", "山东省 青岛市", "山东省", "青岛市常用邮编"],
    ["230000", "安徽省 合肥市", "安徽省", "合肥市常用邮编"],
    ["030000", "山西省 太原市", "山西省", "太原市常用邮编"],
    ["050000", "河北省 石家庄市", "河北省", "石家庄市常用邮编"],
    ["110000", "辽宁省 沈阳市", "辽宁省", "沈阳市常用邮编"],
    ["116000", "辽宁省 大连市", "辽宁省", "大连市常用邮编"],
    ["130000", "吉林省 长春市", "吉林省", "长春市常用邮编"],
    ["150000", "黑龙江省 哈尔滨市", "黑龙江省", "哈尔滨市常用邮编"],
    ["010000", "内蒙古自治区 呼和浩特市", "内蒙古自治区", "呼和浩特市常用邮编"],
    ["750000", "宁夏回族自治区 银川市", "宁夏回族自治区", "银川市常用邮编"],
    ["730000", "甘肃省 兰州市", "甘肃省", "兰州市常用邮编"],
    ["810000", "青海省 西宁市", "青海省", "西宁市常用邮编"],
    ["830000", "新疆维吾尔自治区 乌鲁木齐市", "新疆维吾尔自治区", "乌鲁木齐市常用邮编"],
    ["850000", "西藏自治区 拉萨市", "西藏自治区", "拉萨市常用邮编"],
    ["650000", "云南省 昆明市", "云南省", "昆明市常用邮编"],
    ["550000", "贵州省 贵阳市", "贵州省", "贵阳市常用邮编"],
    ["530000", "广西壮族自治区 南宁市", "广西壮族自治区", "南宁市常用邮编"],
    ["570000", "海南省 海口市", "海南省", "海口市常用邮编"],
    ["572000", "海南省 三亚市", "海南省", "三亚市常用邮编"]
  ].map(([code, area, province, note]) => ({ code, area, province, note }));

  const prefixRecords = [
    ["10", "北京市"], ["20", "上海市"], ["30", "天津市"], ["40", "重庆市"],
    ["05", "河北省"], ["06", "河北省"], ["07", "河北省"], ["03", "山西省"], ["04", "山西省"],
    ["01", "内蒙古自治区"], ["02", "内蒙古自治区"], ["11", "辽宁省"], ["12", "辽宁省"],
    ["13", "吉林省"], ["15", "黑龙江省"], ["16", "黑龙江省"], ["21", "江苏省"], ["22", "江苏省"],
    ["31", "浙江省"], ["32", "浙江省"], ["23", "安徽省"], ["24", "安徽省"], ["35", "福建省"],
    ["36", "福建省"], ["33", "江西省"], ["34", "江西省"], ["25", "山东省"], ["26", "山东省"],
    ["27", "山东省"], ["45", "河南省"], ["46", "河南省"], ["47", "河南省"], ["43", "湖北省"],
    ["44", "湖北省"], ["41", "湖南省"], ["42", "湖南省"], ["51", "广东省"], ["52", "广东省"],
    ["53", "广西壮族自治区"], ["54", "广西壮族自治区"], ["57", "海南省"], ["61", "四川省"],
    ["62", "四川省"], ["63", "四川省"], ["64", "四川省"], ["55", "贵州省"], ["56", "贵州省"],
    ["65", "云南省"], ["66", "云南省"], ["67", "云南省"], ["85", "西藏自治区"], ["71", "陕西省"],
    ["72", "陕西省"], ["73", "甘肃省"], ["74", "甘肃省"], ["81", "青海省"], ["75", "宁夏回族自治区"],
    ["83", "新疆维吾尔自治区"], ["84", "新疆维吾尔自治区"]
  ].map(([prefix, province]) => ({ prefix, province }));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    runGenerateAction(submitButton, queryPostcode);
  });
  copyButton.addEventListener("click", copyPostcodeResult);
  clearButton.addEventListener("click", clearPostcodeTool);
  sampleButton.addEventListener("click", loadPostcodeSample);

  updateCopyState();
  loadPostcodeRecords();

  function loadPostcodeRecords() {
    if (!postcodeRecordsPromise) {
      postcodeRecordsPromise = fetch("/assets/postcodes.json?v=20260707")
        .then((response) => {
          if (!response.ok) {
            throw new Error("postcode data load failed");
          }
          return response.json();
        })
        .then((payload) => {
          const sourceRecords = Array.isArray(payload.records) ? payload.records : [];
          postcodeRecords = sourceRecords.filter(hasConsistentPostcodeProvince);
          renderPostcodeDataMeta(payload, sourceRecords.length, postcodeRecords);
          return postcodeRecords;
        })
        .catch(() => {
          postcodeRecords = [];
          if (dataCoverage) dataCoverage.textContent = "完整候选数据暂未载入，当前仅使用页面内置常用记录。";
          if (dataGeneratedAt) dataGeneratedAt.textContent = "暂不可用";
          return postcodeRecords;
        });
    }
    return postcodeRecordsPromise;
  }

  async function queryPostcode() {
    const query = input.value.trim();
    setPostcodeError("");
    resultBox.hidden = true;
    tbody.textContent = "";
    resultMeta.textContent = "";
    lastResultText = "";
    updateCopyState();

    if (!query) {
      setPostcodeError("请输入完整 6 位邮编、邮编前缀，或省、市、区县名称。");
      input.focus();
      return false;
    }

    await loadPostcodeRecords();
    trackToolEvent("tool_submit", "postcode_lookup");
    const results = /^\d+$/.test(query) ? searchByCode(query) : searchByArea(query);
    if (results.length === 0) {
      setPostcodeError("暂未找到候选。当前不解析街道、路名或门牌号，请缩短为省、市、区县名称，或输入完整 6 位邮编。");
      trackQueryEvent("error", "postcode_lookup");
      return false;
    }

    renderPostcodeResults(query, results);
    trackQueryEvent("success", "postcode_lookup");
    return true;
  }

  function searchByCode(query) {
    const normalized = query.padStart(query.length < 6 ? query.length : 6, "0");
    if (postcodeRecords.length > 0) {
      const legacyMatches = exactRecords
        .filter((record) => record.code === normalized || record.code.startsWith(normalized))
        .map((record) => ({ ...record, type: formatPostcodeCodeMatchType("常用记录", record.code === normalized) }));
      return uniquePostcodeResults([
        ...legacyMatches,
        ...postcodeRecords
        .filter((record) => record.code === normalized || record.code.startsWith(normalized))
        .map((record) => ({ ...record, type: formatPostcodeCodeMatchType(record.type, record.code === normalized) }))
      ]);
    }

    const exact = exactRecords
      .filter((record) => record.code === normalized || record.code.startsWith(normalized))
      .map((record) => ({ ...record, type: formatPostcodeCodeMatchType("常用记录", record.code === normalized) }));

    const prefix = prefixRecords.find((record) => normalized.startsWith(record.prefix));
    if (prefix && normalized.length >= 2 && !exact.some((record) => record.area === prefix.province)) {
      exact.push({
        code: `${prefix.prefix}****`,
        area: prefix.province,
        province: prefix.province,
        type: "省级邮编段",
        note: "根据邮编前两位识别的省级归属，具体投递地址需继续核对。"
      });
    }

    return exact;
  }

  function searchByArea(query) {
    const normalized = query.replace(/\s+/g, "");
    if (postcodeRecords.length > 0) {
      const legacyMatches = exactRecords
        .filter((record) => record.area.replace(/\s+/g, "").includes(normalized) || record.province.includes(normalized))
        .map((record) => ({ ...record, type: record.area.replace(/\s+/g, "").endsWith(normalized) ? "常用区县匹配" : "常用关键词匹配" }));
      return uniquePostcodeResults([
        ...legacyMatches,
        ...postcodeRecords
        .filter((record) => {
          const haystack = `${record.area || ""}${record.province || ""}${record.city || ""}${record.district || ""}${record.keywords || ""}`.replace(/\s+/g, "");
          return haystack.includes(normalized);
        })
      ]).sort((left, right) => rankPostcodeMatch(left, normalized) - rankPostcodeMatch(right, normalized));
    }

    const direct = exactRecords
      .filter((record) => record.area.includes(normalized) || record.province.includes(normalized))
      .map((record) => ({ ...record, type: record.area.endsWith(normalized) ? "地区匹配" : "关键词匹配" }));
    return direct;
  }

  function uniquePostcodeResults(records) {
    const seen = new Set();
    return records.filter((record) => {
      const key = `${record.code}|${record.area}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function hasConsistentPostcodeProvince(record) {
    const prefix = prefixRecords.find((item) => String(record.code || "").startsWith(item.prefix));
    return !prefix || !record.province || prefix.province === record.province;
  }

  function formatPostcodeCodeMatchType(sourceType, isExactCode) {
    const matchType = isExactCode ? "邮编完全命中" : "邮编前缀";
    return sourceType ? `${matchType} · ${sourceType}` : matchType;
  }

  function renderPostcodeDataMeta(payload, sourceCount, records) {
    if (dataCoverage) {
      const provinceCount = new Set(records.map((record) => record.province).filter(Boolean)).size;
      const removedCount = Math.max(0, sourceCount - records.length);
      const filterNote = removedCount > 0 ? `，已排除 ${removedCount} 条省级前缀冲突记录` : "";
      dataCoverage.textContent = `当前加载 ${records.length.toLocaleString("zh-CN")} 条候选，覆盖中国大陆 ${provinceCount} 个省级行政区${filterNote}。`;
    }
    if (dataGeneratedAt) {
      const generatedAt = new Date(payload?.generatedAt || "");
      if (Number.isNaN(generatedAt.getTime())) {
        dataGeneratedAt.textContent = "未记录";
        dataGeneratedAt.removeAttribute("datetime");
        return;
      }
      dataGeneratedAt.dateTime = generatedAt.toISOString();
      dataGeneratedAt.textContent = new Intl.DateTimeFormat("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        timeZone: "Asia/Shanghai"
      }).format(generatedAt);
    }
  }

  function rankPostcodeMatch(record, query) {
    const district = (record.district || "").replace(/\s+/g, "");
    const city = (record.city || "").replace(/\s+/g, "");
    const province = (record.province || "").replace(/\s+/g, "");
    const area = (record.area || "").replace(/\s+/g, "");
    if (String(record.type || "").startsWith("常用") && area.includes(query)) return 0;
    if (district === query) return 0;
    if (district.includes(query)) return 1;
    if (city === query) return 2;
    if (city.includes(query)) return 3;
    if (province === query) return 4;
    if (area.includes(query)) return 5;
    return 6;
  }

  function renderPostcodeResults(query, results) {
    const displayedResults = results.slice(0, 20);
    title.textContent = `"${query}" 的常用邮编候选`;
    const metaParts = [`共找到 ${results.length} 条候选，当前展示 ${displayedResults.length} 条。`];
    if (results.length > displayedResults.length) metaParts.push("结果较多，请补充省市区名称缩小范围。");
    if (!/^\d+$/.test(query) && new Set(results.map((record) => record.province).filter(Boolean)).size > 1) {
      metaParts.push("结果涉及多个省份，请结合完整行政区判断同名地区。");
    }
    if (/^\d{6}$/.test(query)) metaParts.push("邮编完全命中只表示编码相同，不代表地区关系已经过官方核验。");
    resultMeta.textContent = metaParts.join(" ");

    const primary = displayedResults[0];
    const summary = document.createElement("tr");
    summary.className = "postcode-summary-row";
    summary.innerHTML = `
      <td colspan="4">
        <div class="postcode-summary-card">
          <span class="postcode-summary-label">首条候选</span>
          <strong class="postcode-summary-code">${escapeText(primary.code)}</strong>
          <span class="postcode-summary-area">${escapeText(primary.area)}</span>
          <span class="postcode-summary-type">${escapeText(primary.type)}</span>
        </div>
      </td>
    `;
    tbody.appendChild(summary);

    for (const result of displayedResults) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td class="postcode-code-cell">${escapeText(result.code)}</td><td class="postcode-area-cell">${escapeText(result.area)}</td><td class="postcode-type-cell">${escapeText(result.type)}</td><td class="postcode-note-cell">${escapeText(result.note)}</td>`;
      tbody.appendChild(tr);
    }
    lastResultText = displayedResults.map((result) => `${result.code} ${result.area} ${result.type} ${result.note}`).join("\n");
    updateCopyState();
    resultBox.hidden = false;
  }

  async function copyPostcodeResult() {
    if (!lastResultText) {
      setPostcodeError("当前没有可复制的邮编查询结果。");
      return;
    }

    try {
      await navigator.clipboard.writeText(lastResultText);
      setPostcodeError("");
    } catch (error) {
      setPostcodeError("复制失败，请手动复制结果。");
    }
  }

  function clearPostcodeTool() {
    input.value = "";
    tbody.textContent = "";
    resultMeta.textContent = "";
    lastResultText = "";
    updateCopyState();
    resultBox.hidden = true;
    setPostcodeError("");
    input.focus();
  }

  function loadPostcodeSample() {
    input.value = "浦东";
    input.focus();
  }

  function setPostcodeError(message) {
    errorBox.textContent = message;
    errorBox.hidden = !message;
  }
}

function initQrTool() {
  const input = document.querySelector("#qrInput");
  if (!input) return;

  const generateButton = document.querySelector("#qrGenerateButton");
  const copyButton = document.querySelector("#qrCopyButton");
  const downloadButton = document.querySelector("#qrDownloadButton");
  const clearButton = document.querySelector("#qrClearButton");
  const sampleButton = document.querySelector("#qrSampleButton");
  const canvas = document.querySelector("#qrCanvas");
  const statusBox = document.querySelector("#qrStatus");
  const sizeInput = document.querySelector("#qrSizeInput");
  const foregroundInput = document.querySelector("#qrForeground");
  const backgroundInput = document.querySelector("#qrBackground");
  const ctx = canvas.getContext("2d");

  let lastDataUrl = "";

  generateButton.addEventListener("click", () => runGenerateAction(generateButton, generateQr));
  copyButton.addEventListener("click", copyQr);
  downloadButton.addEventListener("click", downloadQr);
  clearButton.addEventListener("click", clearQr);
  sampleButton.addEventListener("click", loadQrSample);

  loadQrSample();

  function generateQr() {
    const value = input.value.trim();
    if (!value) {
      setQrStatus("请输入需要生成二维码的文本或链接。", "error");
      input.focus();
      return false;
    }

    try {
      const qr = createQrMatrix(value);
      drawQr(qr);
      lastDataUrl = canvas.toDataURL("image/png");
      setQrStatus(`二维码已生成，当前内容 ${new TextEncoder().encode(value).length} 字节。`, "success");
      return true;
    } catch (error) {
      setQrStatus(error.message || "二维码生成失败，请缩短内容后重试。", "error");
      return false;
    }
  }

  async function copyQr() {
    if (!lastDataUrl || !navigator.clipboard || !window.ClipboardItem) {
      setQrStatus("当前没有可复制的二维码，或浏览器不支持图片复制。", "error");
      return;
    }

    try {
      const blob = await (await fetch(lastDataUrl)).blob();
      await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
      setQrStatus("二维码图片已复制到剪贴板。", "success");
    } catch (error) {
      setQrStatus("复制失败，可以使用下载按钮保存图片。", "error");
    }
  }

  function downloadQr() {
    if (!lastDataUrl) {
      setQrStatus("当前没有可下载的二维码。", "error");
      return;
    }

    const link = document.createElement("a");
    link.href = lastDataUrl;
    link.download = "t-hub-qrcode.png";
    link.click();
    setQrStatus("二维码 PNG 已准备下载。", "success");
  }

  function clearQr() {
    input.value = "";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    lastDataUrl = "";
    setQrStatus("已清空二维码内容。", "success");
    input.focus();
  }

  function loadQrSample() {
    input.value = "https://example.com/?utm_source=t-hub";
    generateQr();
  }

  function drawQr(qr) {
    const requestedSize = Number(sizeInput.value);
    const size = Number.isFinite(requestedSize) ? Math.min(640, Math.max(180, requestedSize)) : 320;
    const quiet = 4;
    const count = qr.length;
    const cell = Math.floor(size / (count + quiet * 2));
    const canvasSize = cell * (count + quiet * 2);
    canvas.width = canvasSize;
    canvas.height = canvasSize;
    ctx.fillStyle = backgroundInput.value || "#ffffff";
    ctx.fillRect(0, 0, canvasSize, canvasSize);
    ctx.fillStyle = foregroundInput.value || "#111827";

    for (let row = 0; row < count; row += 1) {
      for (let col = 0; col < count; col += 1) {
        if (qr[row][col]) {
          ctx.fillRect((col + quiet) * cell, (row + quiet) * cell, cell, cell);
        }
      }
    }
  }

  function setQrStatus(message, type) {
    statusBox.textContent = message;
    statusBox.className = `json-status ${type || ""}`.trim();
    statusBox.hidden = !message;
  }
}

function initRegexTool() {
  const patternInput = document.querySelector("#regexPattern");
  if (!patternInput) return;

  const flagsInput = document.querySelector("#regexFlags");
  const testInput = document.querySelector("#regexText");
  const runButton = document.querySelector("#regexRunButton");
  const clearButton = document.querySelector("#regexClearButton");
  const sampleButton = document.querySelector("#regexSampleButton");
  const output = document.querySelector("#regexOutput");
  const statusBox = document.querySelector("#regexStatus");

  runButton.addEventListener("click", () => runGenerateAction(runButton, runRegex));
  clearButton.addEventListener("click", clearRegex);
  sampleButton.addEventListener("click", loadRegexSample);

  loadRegexSample();

  function runRegex() {
    const pattern = patternInput.value;
    const text = testInput.value;
    const flags = normalizeRegexFlags(flagsInput.value);
    output.textContent = "";

    if (!pattern) {
      setRegexStatus("请输入正则表达式。", "error");
      patternInput.focus();
      return false;
    }

    try {
      const regex = new RegExp(pattern, flags.includes("g") ? flags : `${flags}g`);
      const matches = [...text.matchAll(regex)];
      if (matches.length === 0) {
        output.innerHTML = '<p class="tool-empty">未匹配到内容。</p>';
        setRegexStatus("测试完成，未找到匹配结果。", "success");
        return true;
      }

      output.innerHTML = matches.map((match, index) => {
        const groups = match.slice(1).map((group, groupIndex) => `<li>捕获组 ${groupIndex + 1}：<code>${escapeText(group ?? "")}</code></li>`).join("");
        return `<article class="match-card"><strong>#${index + 1} ${escapeText(match[0])}</strong><span>位置：${match.index}</span>${groups ? `<ul>${groups}</ul>` : ""}</article>`;
      }).join("");
      setRegexStatus(`测试完成，共找到 ${matches.length} 个匹配。`, "success");
      return true;
    } catch (error) {
      setRegexStatus(`正则表达式无效：${error.message}`, "error");
      return false;
    }
  }

  function normalizeRegexFlags(value) {
    return [...new Set(String(value).replace(/[^dgimsuy]/g, "").split(""))].join("");
  }

  function clearRegex() {
    patternInput.value = "";
    flagsInput.value = "gi";
    testInput.value = "";
    output.textContent = "";
    setRegexStatus("已清空测试内容。", "success");
    patternInput.focus();
  }

  function loadRegexSample() {
    patternInput.value = "\\b[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}\\b";
    flagsInput.value = "gi";
    testInput.value = "联系邮箱：hello@example.com、sales@t-hub.test，也可以在正文中继续查找。";
    runRegex();
  }

  function setRegexStatus(message, type) {
    statusBox.textContent = message;
    statusBox.className = `json-status ${type || ""}`.trim();
    statusBox.hidden = !message;
  }
}

function initTextDedupeTool() {
  const input = document.querySelector("#dedupeInput");
  if (!input) return;

  const output = document.querySelector("#dedupeOutput");
  const trimInput = document.querySelector("#dedupeTrimInput");
  const emptyInput = document.querySelector("#dedupeEmptyInput");
  const sortInput = document.querySelector("#dedupeSortInput");
  const caseInput = document.querySelector("#dedupeCaseInput");
  const runButton = document.querySelector("#dedupeRunButton");
  const copyButton = document.querySelector("#dedupeCopyButton");
  const clearButton = document.querySelector("#dedupeClearButton");
  const sampleButton = document.querySelector("#dedupeSampleButton");
  const statusBox = document.querySelector("#dedupeStatus");

  runButton.addEventListener("click", () => runGenerateAction(runButton, transformTextLines));
  copyButton.addEventListener("click", copyDedupeOutput);
  clearButton.addEventListener("click", clearDedupe);
  sampleButton.addEventListener("click", loadDedupeSample);

  loadDedupeSample();

  function transformTextLines() {
    const rawLines = input.value.split(/\r?\n/);
    const seen = new Set();
    const result = [];

    for (const rawLine of rawLines) {
      const line = trimInput.checked ? rawLine.trim() : rawLine;
      if (emptyInput.checked && !line) continue;
      const key = caseInput.checked ? line.toLowerCase() : line;
      if (!seen.has(key)) {
        seen.add(key);
        result.push(line);
      }
    }

    if (sortInput.checked) {
      result.sort((left, right) => left.localeCompare(right, "zh-CN", { numeric: true }));
    }

    output.value = result.join("\n");
    setDedupeStatus(`处理完成：输入 ${rawLines.length} 行，输出 ${result.length} 行，去除 ${rawLines.length - result.length} 行。`, "success");
    return true;
  }

  async function copyDedupeOutput() {
    if (!output.value) {
      setDedupeStatus("当前没有可复制的结果。", "error");
      return;
    }

    try {
      await navigator.clipboard.writeText(output.value);
      setDedupeStatus("结果已复制到剪贴板。", "success");
    } catch (error) {
      setDedupeStatus("复制失败，请手动复制结果。", "error");
    }
  }

  function clearDedupe() {
    input.value = "";
    output.value = "";
    setDedupeStatus("已清空文本。", "success");
    input.focus();
  }

  function loadDedupeSample() {
    input.value = "apple\nbanana\nApple\norange\nbanana\n\npear\norange";
    trimInput.checked = true;
    emptyInput.checked = true;
    sortInput.checked = true;
    caseInput.checked = true;
    transformTextLines();
  }

  function setDedupeStatus(message, type) {
    statusBox.textContent = message;
    statusBox.className = `json-status ${type || ""}`.trim();
    statusBox.hidden = !message;
  }
}

function initPasswordTool() {
  const output = document.querySelector("#passwordOutput");
  if (!output) return;

  const lengthInput = document.querySelector("#passwordLengthInput");
  const countInput = document.querySelector("#passwordCountInput");
  const upperInput = document.querySelector("#passwordUpperInput");
  const lowerInput = document.querySelector("#passwordLowerInput");
  const numberInput = document.querySelector("#passwordNumberInput");
  const symbolInput = document.querySelector("#passwordSymbolInput");
  const generateButton = document.querySelector("#passwordGenerateButton");
  const copyButton = document.querySelector("#passwordCopyButton");
  const clearButton = document.querySelector("#passwordClearButton");
  const sampleButton = document.querySelector("#passwordSampleButton");
  const statusBox = document.querySelector("#passwordStatus");

  generateButton.addEventListener("click", () => runGenerateAction(generateButton, generatePasswords));
  copyButton.addEventListener("click", copyPasswords);
  clearButton.addEventListener("click", clearPasswords);
  sampleButton.addEventListener("click", loadPasswordSample);

  loadPasswordSample();

  function generatePasswords() {
    const length = Math.min(64, Math.max(6, Number(lengthInput.value) || 16));
    const count = Math.min(50, Math.max(1, Number(countInput.value) || 5));
    const groups = [
      upperInput.checked ? "ABCDEFGHJKLMNPQRSTUVWXYZ" : "",
      lowerInput.checked ? "abcdefghijkmnopqrstuvwxyz" : "",
      numberInput.checked ? "23456789" : "",
      symbolInput.checked ? "!@#$%^&*()-_=+[]{};:,.?" : ""
    ].filter(Boolean);

    if (groups.length === 0) {
      setPasswordStatus("请至少选择一种字符类型。", "error");
      return false;
    }

    const pool = groups.join("");
    const passwords = Array.from({ length: count }, () => createPassword(length, groups, pool));
    output.value = passwords.join("\n");
    setPasswordStatus(`已生成 ${count} 个 ${length} 位随机密码。`, "success");
    return true;
  }

  function createPassword(length, groups, pool) {
    const chars = groups.map((group) => group[randomInt(group.length)]);
    while (chars.length < length) {
      chars.push(pool[randomInt(pool.length)]);
    }
    return shuffle(chars).join("");
  }

  function randomInt(max) {
    const buffer = new Uint32Array(1);
    crypto.getRandomValues(buffer);
    return buffer[0] % max;
  }

  function shuffle(values) {
    for (let index = values.length - 1; index > 0; index -= 1) {
      const swapIndex = randomInt(index + 1);
      [values[index], values[swapIndex]] = [values[swapIndex], values[index]];
    }
    return values;
  }

  async function copyPasswords() {
    if (!output.value) {
      setPasswordStatus("当前没有可复制的密码。", "error");
      return;
    }

    try {
      await navigator.clipboard.writeText(output.value);
      setPasswordStatus("密码已复制到剪贴板。", "success");
    } catch (error) {
      setPasswordStatus("复制失败，请手动复制结果。", "error");
    }
  }

  function clearPasswords() {
    output.value = "";
    setPasswordStatus("已清空生成结果。", "success");
  }

  function loadPasswordSample() {
    lengthInput.value = "16";
    countInput.value = "5";
    upperInput.checked = true;
    lowerInput.checked = true;
    numberInput.checked = true;
    symbolInput.checked = true;
    generatePasswords();
  }

  function setPasswordStatus(message, type) {
    statusBox.textContent = message;
    statusBox.className = `json-status ${type || ""}`.trim();
    statusBox.hidden = !message;
  }
}

function initColorTool() {
  const input = document.querySelector("#colorInput");
  if (!input) return;

  const preview = document.querySelector("#colorPreview");
  const hexOutput = document.querySelector("#colorHexOutput");
  const rgbOutput = document.querySelector("#colorRgbOutput");
  const hslOutput = document.querySelector("#colorHslOutput");
  const runButton = document.querySelector("#colorConvertButton");
  const copyButton = document.querySelector("#colorCopyButton");
  const clearButton = document.querySelector("#colorClearButton");
  const sampleButton = document.querySelector("#colorSampleButton");
  const statusBox = document.querySelector("#colorStatus");

  runButton.addEventListener("click", () => runGenerateAction(runButton, convertColor));
  copyButton.addEventListener("click", copyColor);
  clearButton.addEventListener("click", clearColor);
  sampleButton.addEventListener("click", loadColorSample);

  loadColorSample();

  function convertColor() {
    const color = parseColor(input.value.trim());
    if (!color) {
      setColorStatus("请输入有效颜色，例如 #0f6970、rgb(15,105,112) 或 hsl(184,76%,25%)。", "error");
      input.focus();
      return false;
    }

    const hsl = rgbToHsl(color.r, color.g, color.b);
    const hex = rgbToHex(color.r, color.g, color.b);
    const rgb = `rgb(${color.r}, ${color.g}, ${color.b})`;
    const hslText = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
    preview.style.background = hex;
    preview.textContent = hex;
    hexOutput.value = hex;
    rgbOutput.value = rgb;
    hslOutput.value = hslText;
    setColorStatus("颜色转换完成。", "success");
    return true;
  }

  async function copyColor() {
    const value = [hexOutput.value, rgbOutput.value, hslOutput.value].filter(Boolean).join("\n");
    if (!value) {
      setColorStatus("当前没有可复制的颜色结果。", "error");
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      setColorStatus("颜色结果已复制到剪贴板。", "success");
    } catch (error) {
      setColorStatus("复制失败，请手动复制结果。", "error");
    }
  }

  function clearColor() {
    input.value = "";
    preview.style.background = "#f8fbf9";
    preview.textContent = "预览";
    hexOutput.value = "";
    rgbOutput.value = "";
    hslOutput.value = "";
    setColorStatus("已清空颜色内容。", "success");
    input.focus();
  }

  function loadColorSample() {
    input.value = "#0f6970";
    convertColor();
  }

  function setColorStatus(message, type) {
    statusBox.textContent = message;
    statusBox.className = `json-status ${type || ""}`.trim();
    statusBox.hidden = !message;
  }
}

function initCaseTool() {
  const input = document.querySelector("#caseInput");
  if (!input) return;

  const output = document.querySelector("#caseOutput");
  const modeSelect = document.querySelector("#caseModeSelect");
  const runButton = document.querySelector("#caseConvertButton");
  const copyButton = document.querySelector("#caseCopyButton");
  const clearButton = document.querySelector("#caseClearButton");
  const sampleButton = document.querySelector("#caseSampleButton");
  const statusBox = document.querySelector("#caseStatus");

  runButton.addEventListener("click", () => runGenerateAction(runButton, convertCase));
  copyButton.addEventListener("click", copyCase);
  clearButton.addEventListener("click", clearCase);
  sampleButton.addEventListener("click", loadCaseSample);

  loadCaseSample();

  function convertCase() {
    const words = splitCaseWords(input.value);
    if (words.length === 0) {
      setCaseStatus("请输入需要转换的文本。", "error");
      input.focus();
      return false;
    }

    const mode = modeSelect.value;
    const result = formatCaseWords(words, mode);
    output.value = result;
    setCaseStatus(`已转换为 ${modeSelect.options[modeSelect.selectedIndex].textContent}。`, "success");
    return true;
  }

  async function copyCase() {
    if (!output.value) {
      setCaseStatus("当前没有可复制的转换结果。", "error");
      return;
    }
    try {
      await navigator.clipboard.writeText(output.value);
      setCaseStatus("结果已复制到剪贴板。", "success");
    } catch (error) {
      setCaseStatus("复制失败，请手动复制结果。", "error");
    }
  }

  function clearCase() {
    input.value = "";
    output.value = "";
    setCaseStatus("已清空文本。", "success");
    input.focus();
  }

  function loadCaseSample() {
    input.value = "user profile page title";
    modeSelect.value = "camel";
    convertCase();
  }

  function setCaseStatus(message, type) {
    statusBox.textContent = message;
    statusBox.className = `json-status ${type || ""}`.trim();
    statusBox.hidden = !message;
  }
}

function initJwtTool() {
  const input = document.querySelector("#jwtInput");
  if (!input) return;

  const headerOutput = document.querySelector("#jwtHeaderOutput");
  const payloadOutput = document.querySelector("#jwtPayloadOutput");
  const runButton = document.querySelector("#jwtParseButton");
  const copyButton = document.querySelector("#jwtCopyButton");
  const clearButton = document.querySelector("#jwtClearButton");
  const sampleButton = document.querySelector("#jwtSampleButton");
  const statusBox = document.querySelector("#jwtStatus");
  const resultTabs = document.querySelectorAll("[data-jwt-tab]");
  const resultPanes = document.querySelectorAll("[data-jwt-pane]");

  runButton.addEventListener("click", () => runGenerateAction(runButton, parseJwt));
  copyButton.addEventListener("click", copyJwt);
  clearButton.addEventListener("click", clearJwt);
  sampleButton.addEventListener("click", loadJwtSample);
  resultTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.jwtTab;
      resultTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("active", active);
        item.setAttribute("aria-selected", String(active));
      });
      resultPanes.forEach((pane) => {
        const active = pane.dataset.jwtPane === target;
        pane.classList.toggle("active", active);
        pane.hidden = !active;
      });
    });
  });

  loadJwtSample();

  function parseJwt() {
    const token = input.value.trim();
    const parts = token.split(".");
    if (parts.length < 2) {
      setJwtStatus("请输入标准 JWT，至少包含 header.payload.signature 三段。", "error");
      input.focus();
      return false;
    }

    try {
      const header = JSON.parse(base64UrlDecode(parts[0]));
      const payload = JSON.parse(base64UrlDecode(parts[1]));
      headerOutput.value = JSON.stringify(header, null, 2);
      payloadOutput.value = JSON.stringify(payload, null, 2);
      const exp = typeof payload.exp === "number" ? `；过期时间：${formatLocalDateTime(new Date(payload.exp * 1000))}` : "";
      setJwtStatus(`JWT 解析完成。本工具只解码内容，不验证签名${exp}。`, "success");
      return true;
    } catch (error) {
      setJwtStatus("JWT 解析失败，请检查 token 是否完整且 Base64URL 内容有效。", "error");
      return false;
    }
  }

  async function copyJwt() {
    const value = `Header:\n${headerOutput.value}\n\nPayload:\n${payloadOutput.value}`.trim();
    if (!headerOutput.value && !payloadOutput.value) {
      setJwtStatus("当前没有可复制的解析结果。", "error");
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      setJwtStatus("解析结果已复制到剪贴板。", "success");
    } catch (error) {
      setJwtStatus("复制失败，请手动复制结果。", "error");
    }
  }

  function clearJwt() {
    input.value = "";
    headerOutput.value = "";
    payloadOutput.value = "";
    setJwtStatus("已清空 JWT 内容。", "success");
    input.focus();
  }

  function loadJwtSample() {
    input.value = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMDAxIiwibmFtZSI6IlQtSHViIFVzZXIiLCJyb2xlIjoiZGVtbyIsImlhdCI6MTcyMDAwMDAwMCwiZXhwIjo0MTAyNDQ0ODAwfQ.demo-signature";
    parseJwt();
  }

  function setJwtStatus(message, type) {
    statusBox.textContent = message;
    statusBox.className = `json-status ${type || ""}`.trim();
    statusBox.hidden = !message;
  }
}

function initCronTool() {
  const input = document.querySelector("#cronInput");
  if (!input) return;

  const output = document.querySelector("#cronOutput");
  const runButton = document.querySelector("#cronParseButton");
  const copyButton = document.querySelector("#cronCopyButton");
  const clearButton = document.querySelector("#cronClearButton");
  const sampleButton = document.querySelector("#cronSampleButton");
  const statusBox = document.querySelector("#cronStatus");

  runButton.addEventListener("click", () => runGenerateAction(runButton, parseCron));
  copyButton.addEventListener("click", copyCron);
  clearButton.addEventListener("click", clearCron);
  sampleButton.addEventListener("click", loadCronSample);

  loadCronSample();

  function parseCron() {
    const expression = input.value.trim();
    const fields = expression.split(/\s+/);
    if (fields.length !== 5) {
      setCronStatus("请输入 5 段 Cron 表达式：分钟 小时 日期 月份 星期。", "error");
      input.focus();
      return false;
    }

    try {
      const cron = {
        minute: parseCronField(fields[0], 0, 59),
        hour: parseCronField(fields[1], 0, 23),
        day: parseCronField(fields[2], 1, 31),
        month: parseCronField(fields[3], 1, 12),
        weekday: parseCronField(fields[4], 0, 6, true)
      };
      const dates = nextCronDates(cron, 8);
      output.value = dates.map((date, index) => `${index + 1}. ${formatLocalDateTime(date)}`).join("\n");
      setCronStatus("Cron 表达式解析完成，已列出接下来 8 次执行时间。", "success");
      return true;
    } catch (error) {
      setCronStatus(error.message || "Cron 表达式解析失败，请检查字段范围。", "error");
      return false;
    }
  }

  async function copyCron() {
    if (!output.value) {
      setCronStatus("当前没有可复制的解析结果。", "error");
      return;
    }
    try {
      await navigator.clipboard.writeText(output.value);
      setCronStatus("执行时间已复制到剪贴板。", "success");
    } catch (error) {
      setCronStatus("复制失败，请手动复制结果。", "error");
    }
  }

  function clearCron() {
    input.value = "";
    output.value = "";
    setCronStatus("已清空 Cron 内容。", "success");
    input.focus();
  }

  function loadCronSample() {
    input.value = "*/15 9-18 * * 1-5";
    parseCron();
  }

  function setCronStatus(message, type) {
    statusBox.textContent = message;
    statusBox.className = `json-status ${type || ""}`.trim();
    statusBox.hidden = !message;
  }
}

function initUrlParserTool() {
  const input = document.querySelector("#urlParserInput");
  const output = document.querySelector("#urlParserOutput");
  const status = document.querySelector("#urlParserStatus");
  const parseButton = document.querySelector("#urlParserRunButton");
  const copyButton = document.querySelector("#urlParserCopyButton");
  const clearButton = document.querySelector("#urlParserClearButton");
  const sampleButton = document.querySelector("#urlParserSampleButton");
  if (!input || !output || !status || !parseButton || !copyButton || !clearButton || !sampleButton) return;

  const parse = () => {
    const raw = input.value.trim();
    if (!raw) return setToolStatus(status, "请输入需要解析的网址。", true);
    try {
      const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
      const params = {};
      url.searchParams.forEach((value, key) => {
        if (Object.prototype.hasOwnProperty.call(params, key)) {
          params[key] = Array.isArray(params[key]) ? [...params[key], value] : [params[key], value];
        } else params[key] = value;
      });
      output.value = JSON.stringify({
        href: url.href,
        protocol: url.protocol.replace(":", ""),
        hostname: url.hostname,
        port: url.port || "默认端口",
        pathname: url.pathname || "/",
        hash: url.hash || "无",
        query: params
      }, null, 2);
      setToolStatus(status, "已解析 URL 结构。", false);
    } catch (error) {
      setToolStatus(status, "URL 格式无效，请检查协议、域名或特殊字符。", true);
    }
  };

  parseButton.addEventListener("click", parse);
  sampleButton.addEventListener("click", () => { input.value = "https://example.com/products/list?category=tools&tag=online#details"; parse(); });
  clearButton.addEventListener("click", () => { input.value = ""; output.value = ""; status.hidden = true; input.focus(); });
  copyButton.addEventListener("click", async () => {
    if (!output.value) return setToolStatus(status, "请先解析 URL。", true);
    try { await navigator.clipboard.writeText(output.value); setToolStatus(status, "解析结果已复制。", false); } catch { setToolStatus(status, "复制失败，请手动复制结果。", true); }
  });
}

function initJsonToCsvTool() {
  const input = document.querySelector("#jsonCsvInput");
  const output = document.querySelector("#jsonCsvOutput");
  const status = document.querySelector("#jsonCsvStatus");
  const runButton = document.querySelector("#jsonCsvRunButton");
  const copyButton = document.querySelector("#jsonCsvCopyButton");
  const clearButton = document.querySelector("#jsonCsvClearButton");
  const sampleButton = document.querySelector("#jsonCsvSampleButton");
  if (!input || !output || !status || !runButton || !copyButton || !clearButton || !sampleButton) return;

  const convert = () => {
    try {
      const value = JSON.parse(input.value);
      const rows = Array.isArray(value) ? value : value.data;
      if (!Array.isArray(rows) || rows.length === 0 || rows.some((row) => !row || Array.isArray(row) || typeof row !== "object")) {
        throw new Error("请输入对象数组，或包含 data 对象数组的 JSON。");
      }
      const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
      const escape = (cell) => {
        const text = cell === null || cell === undefined ? "" : typeof cell === "object" ? JSON.stringify(cell) : String(cell);
        return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
      };
      output.value = [headers.map(escape).join(","), ...rows.map((row) => headers.map((header) => escape(row[header])).join(","))].join("\n");
      setToolStatus(status, `已转换 ${rows.length} 行、${headers.length} 列。`, false);
    } catch (error) {
      setToolStatus(status, error.message || "JSON 格式无效。", true);
    }
  };

  runButton.addEventListener("click", convert);
  sampleButton.addEventListener("click", () => { input.value = '[\n  {"name":"Alice","role":"编辑","score":92},\n  {"name":"Bob","role":"访客","score":86}\n]'; convert(); });
  clearButton.addEventListener("click", () => { input.value = ""; output.value = ""; status.hidden = true; input.focus(); });
  copyButton.addEventListener("click", async () => {
    if (!output.value) return setToolStatus(status, "请先转换 JSON。", true);
    try { await navigator.clipboard.writeText(output.value); setToolStatus(status, "CSV 已复制。", false); } catch { setToolStatus(status, "复制失败，请手动复制结果。", true); }
  });
}

function initTextStatsTool() {
  const input = document.querySelector("#textStatsInput");
  const output = document.querySelector("#textStatsOutput");
  const status = document.querySelector("#textStatsStatus");
  const runButton = document.querySelector("#textStatsRunButton");
  const copyButton = document.querySelector("#textStatsCopyButton");
  const clearButton = document.querySelector("#textStatsClearButton");
  const sampleButton = document.querySelector("#textStatsSampleButton");
  if (!input || !output || !status || !runButton || !copyButton || !clearButton || !sampleButton) return;

  const calculate = () => {
    const value = input.value;
    if (!value) return setToolStatus(status, "请输入需要统计的文本。", true);
    const characters = [...value].length;
    const noWhitespace = [...value.replace(/\s/g, "")].length;
    const lines = value.split(/\r?\n/).length;
    const words = value.trim().match(/[A-Za-z0-9]+(?:['-][A-Za-z0-9]+)*/g)?.length || 0;
    const chinese = value.match(/[\u3400-\u9fff]/g)?.length || 0;
    output.value = [
      `字符数（含空格）：${characters}`,
      `字符数（不含空格）：${noWhitespace}`,
      `行数：${lines}`,
      `英文单词数：${words}`,
      `中文字符数：${chinese}`
    ].join("\n");
    setToolStatus(status, "统计完成。", false);
  };

  runButton.addEventListener("click", calculate);
  sampleButton.addEventListener("click", () => { input.value = "写清楚，做得快。\nUse simple tools to finish small tasks."; calculate(); });
  clearButton.addEventListener("click", () => { input.value = ""; output.value = ""; status.hidden = true; input.focus(); });
  copyButton.addEventListener("click", async () => {
    if (!output.value) return setToolStatus(status, "请先统计文本。", true);
    try { await navigator.clipboard.writeText(output.value); setToolStatus(status, "统计结果已复制。", false); } catch { setToolStatus(status, "复制失败，请手动复制结果。", true); }
  });
}

function initTimezoneConverterTool() {
  const datetime = document.querySelector("#timezoneDateTime");
  const source = document.querySelector("#timezoneSource");
  const target = document.querySelector("#timezoneTarget");
  const output = document.querySelector("#timezoneOutput");
  const status = document.querySelector("#timezoneStatus");
  const runButton = document.querySelector("#timezoneConvertButton");
  const copyButton = document.querySelector("#timezoneCopyButton");
  const sampleButton = document.querySelector("#timezoneSampleButton");
  const nowButton = document.querySelector("#timezoneNowButton");
  if (!datetime || !source || !target || !output || !status || !runButton || !copyButton || !sampleButton || !nowButton) return;

  const offsetAt = (date, timeZone) => {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(date);
    const value = Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
    return Date.UTC(value.year, Number(value.month) - 1, value.day, value.hour, value.minute, value.second) - date.getTime();
  };
  const format = (date, timeZone) => new Intl.DateTimeFormat("zh-CN", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23", timeZoneName: "short" }).format(date);
  const convert = () => {
    if (!datetime.value) return setToolStatus(status, "请选择日期和时间。", true);
    const [datePart, timePart] = datetime.value.split("T");
    const [year, month, day] = datePart.split("-").map(Number);
    const [hour, minute] = timePart.split(":").map(Number);
    const localAsUtc = new Date(Date.UTC(year, month - 1, day, hour, minute));
    let instant = new Date(localAsUtc.getTime() - offsetAt(localAsUtc, source.value));
    instant = new Date(localAsUtc.getTime() - offsetAt(instant, source.value));
    output.value = [`原时区：${format(instant, source.value)}`, `目标时区：${format(instant, target.value)}`, `UTC：${instant.toISOString().replace("T", " ").replace(".000Z", " UTC")}`].join("\n");
    setToolStatus(status, "换算完成。夏令时规则会按所选时区自动处理。", false);
  };
  const setNow = () => { const now = new Date(); datetime.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}T${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`; convert(); };
  runButton.addEventListener("click", convert); nowButton.addEventListener("click", setNow);
  sampleButton.addEventListener("click", () => { datetime.value = "2026-07-11T09:30"; source.value = "Asia/Shanghai"; target.value = "America/New_York"; convert(); });
  copyButton.addEventListener("click", async () => { if (!output.value) return setToolStatus(status, "请先完成换算。", true); try { await navigator.clipboard.writeText(output.value); setToolStatus(status, "换算结果已复制。", false); } catch { setToolStatus(status, "复制失败，请手动复制结果。", true); } });
}

function initUtmAnalyzerTool() {
  const input = document.querySelector("#utmAnalyzerInput"); const output = document.querySelector("#utmAnalyzerOutput"); const status = document.querySelector("#utmAnalyzerStatus");
  const runButton = document.querySelector("#utmAnalyzerRunButton"); const copyButton = document.querySelector("#utmAnalyzerCopyButton"); const clearButton = document.querySelector("#utmAnalyzerClearButton"); const sampleButton = document.querySelector("#utmAnalyzerSampleButton");
  if (!input || !output || !status || !runButton || !copyButton || !clearButton || !sampleButton) return;
  const analyze = () => {
    const lines = input.value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    if (!lines.length) return setToolStatus(status, "每行输入一条推广链接。", true);
    const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
    const rows = lines.map((line, index) => { try { const url = new URL(line); return { index: index + 1, host: url.hostname, ...Object.fromEntries(keys.map((key) => [key, url.searchParams.get(key) || "-"])) }; } catch { throw new Error(`第 ${index + 1} 行不是有效 URL。`); } });
    output.value = ["序号\t域名\t来源\t媒介\t活动\t关键词\t内容", ...rows.map((row) => [row.index, row.host, row.utm_source, row.utm_medium, row.utm_campaign, row.utm_term, row.utm_content].join("\t"))].join("\n");
    const missing = rows.filter((row) => row.utm_source === "-" || row.utm_medium === "-" || row.utm_campaign === "-").length;
    setToolStatus(status, missing ? `已解析 ${rows.length} 条链接，其中 ${missing} 条缺少核心 UTM 参数。` : `已解析 ${rows.length} 条链接，核心 UTM 参数完整。`, false);
  };
  runButton.addEventListener("click", () => { try { analyze(); } catch (error) { setToolStatus(status, error.message, true); } });
  sampleButton.addEventListener("click", () => { input.value = "https://example.com/?utm_source=wechat&utm_medium=social&utm_campaign=summer\nhttps://example.com/?utm_source=google&utm_medium=cpc&utm_campaign=summer&utm_content=a01"; analyze(); });
  clearButton.addEventListener("click", () => { input.value = ""; output.value = ""; status.hidden = true; input.focus(); });
  copyButton.addEventListener("click", async () => { if (!output.value) return setToolStatus(status, "请先解析推广链接。", true); try { await navigator.clipboard.writeText(output.value); setToolStatus(status, "结果已复制，可直接粘贴到表格。", false); } catch { setToolStatus(status, "复制失败，请手动复制结果。", true); } });
}

function initKeywordGrouperTool() {
  const input = document.querySelector("#keywordGrouperInput"); const rules = document.querySelector("#keywordGrouperRules"); const output = document.querySelector("#keywordGrouperOutput"); const status = document.querySelector("#keywordGrouperStatus");
  const runButton = document.querySelector("#keywordGrouperRunButton"); const copyButton = document.querySelector("#keywordGrouperCopyButton"); const clearButton = document.querySelector("#keywordGrouperClearButton"); const sampleButton = document.querySelector("#keywordGrouperSampleButton");
  if (!input || !rules || !output || !status || !runButton || !copyButton || !clearButton || !sampleButton) return;
  const group = () => {
    const keywords = input.value.split(/\r?\n/).map((value) => value.trim()).filter(Boolean);
    const groups = rules.value.split(/\r?\n/).map((line) => { const [name, terms] = line.split(/[:：]/); return { name: name?.trim(), terms: terms?.split(/[，,]/).map((term) => term.trim().toLowerCase()).filter(Boolean) || [] }; }).filter((item) => item.name && item.terms.length);
    if (!keywords.length || !groups.length) return setToolStatus(status, "请输入关键词，并至少配置一条“分组名：匹配词”规则。", true);
    const result = new Map(groups.map((item) => [item.name, []])); const other = [];
    keywords.forEach((keyword) => { const match = groups.find((item) => item.terms.some((term) => keyword.toLowerCase().includes(term))); if (match) result.get(match.name).push(keyword); else other.push(keyword); });
    output.value = [...groups.map((item) => `【${item.name}】\n${result.get(item.name).join("\n") || "（无匹配）"}`), `【未分组】\n${other.join("\n") || "（无匹配）"}`].join("\n\n");
    setToolStatus(status, `已处理 ${keywords.length} 个关键词，命中 ${groups.length} 个分组规则。`, false);
  };
  runButton.addEventListener("click", group); sampleButton.addEventListener("click", () => { input.value = "无线蓝牙耳机\n降噪耳机推荐\n手机壳透明\niPhone 手机壳"; rules.value = "耳机：耳机,降噪\n手机壳：手机壳,保护壳"; group(); });
  clearButton.addEventListener("click", () => { input.value = ""; rules.value = ""; output.value = ""; status.hidden = true; input.focus(); }); copyButton.addEventListener("click", async () => { if (!output.value) return setToolStatus(status, "请先完成分组。", true); try { await navigator.clipboard.writeText(output.value); setToolStatus(status, "分组结果已复制。", false); } catch { setToolStatus(status, "复制失败，请手动复制结果。", true); } });
}

function initBatchReplaceTool() {
  const input = document.querySelector("#batchReplaceInput"); const rules = document.querySelector("#batchReplaceRules"); const output = document.querySelector("#batchReplaceOutput"); const status = document.querySelector("#batchReplaceStatus");
  const runButton = document.querySelector("#batchReplaceRunButton"); const copyButton = document.querySelector("#batchReplaceCopyButton"); const clearButton = document.querySelector("#batchReplaceClearButton"); const sampleButton = document.querySelector("#batchReplaceSampleButton");
  if (!input || !rules || !output || !status || !runButton || !copyButton || !clearButton || !sampleButton) return;
  const replace = () => {
    const entries = rules.value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line, index) => { const match = line.match(/^(.*?)\s*(?:=>|→)\s*(.*)$/); if (!match || !match[1]) throw new Error(`第 ${index + 1} 条规则格式应为“查找 => 替换”。`); return [match[1], match[2]]; });
    if (!input.value || !entries.length) return setToolStatus(status, "请输入原文，并至少配置一条替换规则。", true);
    output.value = entries.reduce((value, [from, to]) => value.split(from).join(to), input.value); setToolStatus(status, `已按 ${entries.length} 条规则完成替换。`, false);
  };
  runButton.addEventListener("click", () => { try { replace(); } catch (error) { setToolStatus(status, error.message, true); } }); sampleButton.addEventListener("click", () => { input.value = "夏季活动 - 新品上线\n活动页面：/summer"; rules.value = "夏季 => 夏日\n活动 => 专题\n/summer => /campaign/summer"; replace(); });
  clearButton.addEventListener("click", () => { input.value = ""; rules.value = ""; output.value = ""; status.hidden = true; input.focus(); }); copyButton.addEventListener("click", async () => { if (!output.value) return setToolStatus(status, "请先完成替换。", true); try { await navigator.clipboard.writeText(output.value); setToolStatus(status, "替换结果已复制。", false); } catch { setToolStatus(status, "复制失败，请手动复制结果。", true); } });
}

function initCharacterLimitTool() {
  const title = document.querySelector("#limitTitle"); const description = document.querySelector("#limitDescription"); const content = document.querySelector("#limitContent"); const output = document.querySelector("#characterLimitOutput"); const status = document.querySelector("#characterLimitStatus");
  const runButton = document.querySelector("#characterLimitRunButton"); const copyButton = document.querySelector("#characterLimitCopyButton"); const clearButton = document.querySelector("#characterLimitClearButton"); const sampleButton = document.querySelector("#characterLimitSampleButton");
  if (!title || !description || !content || !output || !status || !runButton || !copyButton || !clearButton || !sampleButton) return;
  const check = () => {
    const fields = [["标题", title.value, 30], ["描述", description.value, 80], ["正文摘要", content.value, 200]];
    output.value = fields.map(([name, value, limit]) => { const length = [...value].length; return `${name}：${length}/${limit} ${length > limit ? "超出 " + (length - limit) + " 个字符" : "剩余 " + (limit - length) + " 个字符"}`; }).join("\n");
    setToolStatus(status, fields.some(([, value, limit]) => [...value].length > limit) ? "存在超限字段，请调整后再发布。" : "全部字段都在建议限制内。", false);
  };
  runButton.addEventListener("click", check); sampleButton.addEventListener("click", () => { title.value = "夏日新品限时优惠"; description.value = "精选夏日好物限时上线，领取优惠后即可下单。"; content.value = "活动摘要示例：适合用于落地页、社交平台和广告素材发布前的篇幅检查。"; check(); });
  clearButton.addEventListener("click", () => { title.value = ""; description.value = ""; content.value = ""; output.value = ""; status.hidden = true; title.focus(); }); copyButton.addEventListener("click", async () => { if (!output.value) return setToolStatus(status, "请先检查字符限制。", true); try { await navigator.clipboard.writeText(output.value); setToolStatus(status, "检查结果已复制。", false); } catch { setToolStatus(status, "复制失败，请手动复制结果。", true); } });
}

function initRunningPaceTool() {
  const root = document.querySelector("#runningPaceTool");
  if (!root) return;
  const modeButtons = [...root.querySelectorAll("[data-pace-mode]")];
  const modeInput = root.querySelector("#paceMode");
  const distance = root.querySelector("#paceDistance");
  const hours = root.querySelector("#paceHours");
  const minutes = root.querySelector("#paceMinutes");
  const seconds = root.querySelector("#paceSeconds");
  const paceMinutes = root.querySelector("#pacePaceMinutes");
  const paceSeconds = root.querySelector("#pacePaceSeconds");
  const output = root.querySelector("#runningPaceOutput");
  const status = root.querySelector("#runningPaceStatus");
  const calculateButton = root.querySelector("#runningPaceCalculate");
  const copyButton = root.querySelector("#runningPaceCopy");
  const sampleButton = root.querySelector("#runningPaceSample");
  const resetButton = root.querySelector("#runningPaceReset");
  const setMode = (mode) => {
    modeInput.value = mode;
    modeButtons.forEach((button) => button.classList.toggle("active", button.dataset.paceMode === mode));
    root.querySelectorAll("[data-pace-fields]").forEach((group) => { group.hidden = group.dataset.paceFields.split(" ").includes(mode); });
    output.value = ""; status.hidden = true;
  };
  const formatTime = (totalSeconds) => {
    const rounded = Math.round(totalSeconds); const h = Math.floor(rounded / 3600); const m = Math.floor((rounded % 3600) / 60); const s = rounded % 60;
    return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
  };
  const calculate = () => {
    const mode = modeInput.value; const km = Number(distance.value); const total = Number(hours.value || 0) * 3600 + Number(minutes.value || 0) * 60 + Number(seconds.value || 0); const pace = Number(paceMinutes.value || 0) * 60 + Number(paceSeconds.value || 0);
    try {
      let resolvedDistance = km; let resolvedTime = total; let resolvedPace = pace;
      if (mode === "pace") { if (!(km > 0) || !(total > 0)) throw new Error("请输入大于 0 的距离和用时。"); resolvedPace = total / km; }
      if (mode === "time") { if (!(km > 0) || !(pace > 0)) throw new Error("请输入大于 0 的距离和配速。"); resolvedTime = km * pace; }
      if (mode === "distance") { if (!(total > 0) || !(pace > 0)) throw new Error("请输入大于 0 的用时和配速。"); resolvedDistance = total / pace; }
      const speed = 3600 / resolvedPace;
      output.value = [
        `距离：${resolvedDistance.toFixed(resolvedDistance < 10 ? 2 : 1)} km`,
        `总用时：${formatTime(resolvedTime)}`,
        `平均配速：${formatTime(resolvedPace)} /km`,
        `平均速度：${speed.toFixed(2)} km/h`,
        "",
        "常用分段预估",
        `1 km：${formatTime(resolvedPace)}`,
        `5 km：${formatTime(resolvedPace * 5)}`,
        `10 km：${formatTime(resolvedPace * 10)}`
      ].join("\n");
      setToolStatus(status, "计算完成。分段时间按全程平均配速估算。", false);
    } catch (error) { setToolStatus(status, error.message, true); }
  };
  modeButtons.forEach((button) => button.addEventListener("click", () => setMode(button.dataset.paceMode)));
  calculateButton.addEventListener("click", calculate);
  sampleButton.addEventListener("click", () => { setMode("pace"); distance.value = "10"; hours.value = "0"; minutes.value = "52"; seconds.value = "30"; calculate(); });
  resetButton.addEventListener("click", () => { root.querySelectorAll("input").forEach((input) => { if (input.type !== "hidden") input.value = ""; }); output.value = ""; status.hidden = true; setMode("pace"); });
  copyButton.addEventListener("click", async () => { if (!output.value) return setToolStatus(status, "请先完成计算。", true); try { await navigator.clipboard.writeText(output.value); setToolStatus(status, "结果已复制。", false); } catch { setToolStatus(status, "复制失败，请手动复制结果。", true); } });
  setMode("pace");
}

function initRunalyzePaceTool() {
  const root = document.querySelector("#runalyzePaceTool");
  if (!root) return;
  const value = root.querySelector("#runalyzePaceValue");
  const unit = root.querySelector("#runalyzePaceUnit");
  const output = root.querySelector("#runalyzePaceOutput");
  const status = root.querySelector("#runalyzePaceStatus");
  const calculateButton = root.querySelector("#runalyzePaceCalculate");
  const copyButton = root.querySelector("#runalyzePaceCopy");
  const sampleButton = root.querySelector("#runalyzePaceSample");
  const resetButton = root.querySelector("#runalyzePaceReset");
  if (!value || !unit || !output || !status || !calculateButton || !copyButton || !sampleButton || !resetButton) return;

  const parsePace = (raw) => {
    const normalized = raw.trim().replace(/,/g, ".");
    if (!normalized) return 0;
    const [minutesText, secondsText] = normalized.split(/[.:]/);
    const minutes = Number(minutesText);
    const seconds = secondsText === undefined ? 0 : Number(secondsText);
    if (!Number.isFinite(minutes) || !Number.isFinite(seconds) || minutes < 0 || seconds < 0 || seconds >= 60) return NaN;
    return minutes * 60 + seconds;
  };
  const formatPace = (seconds) => { const rounded = Math.round(seconds); return `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, "0")}`; };
  const formatTime = (seconds) => {
    const rounded = Math.round(seconds); const hours = Math.floor(rounded / 3600); const minutes = Math.floor((rounded % 3600) / 60); const rest = rounded % 60;
    return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}` : `${minutes}:${String(rest).padStart(2, "0")}`;
  };
  const calculate = () => {
    let paceSeconds = parsePace(value.value);
    if (unit.value === "kmh" || unit.value === "mph") {
      const speed = Number(value.value);
      if (!Number.isFinite(speed) || speed <= 0) return setToolStatus(status, "请输入大于 0 的速度。", true);
      paceSeconds = unit.value === "kmh" ? 3600 / speed : 3600 / (speed * 1.609344);
    }
    if (!Number.isFinite(paceSeconds) || paceSeconds <= 0) return setToolStatus(status, "请输入正确配速，例如 5:30 或 5.30。", true);
    if (unit.value === "mi") paceSeconds /= 1.609344;
    const speedKmh = 3600 / paceSeconds;
    const rows = [["100 米", 0.1], ["400 米", 0.4], ["1 公里", 1], ["1 英里", 1.609344], ["5 公里", 5], ["10 公里", 10], ["半程马拉松", 21.0975], ["马拉松", 42.195]];
    output.value = [
      `配速：${formatPace(paceSeconds)} /km`,
      `配速：${formatPace(paceSeconds * 1.609344)} /mi`,
      `速度：${speedKmh.toFixed(2)} km/h`,
      `速度：${(speedKmh / 1.609344).toFixed(2)} mph`,
      "",
      "标准距离完赛时间",
      ...rows.map(([name, distance]) => `${name.padEnd(8, "　")} ${formatTime(paceSeconds * distance)}`)
    ].join("\n");
    setToolStatus(status, "换算完成。距离时间按匀速配速估算。", false);
  };
  calculateButton.addEventListener("click", calculate);
  sampleButton.addEventListener("click", () => { value.value = "5.30"; unit.value = "km"; calculate(); });
  resetButton.addEventListener("click", () => { value.value = ""; unit.value = "km"; output.value = ""; status.hidden = true; value.focus(); });
  copyButton.addEventListener("click", async () => { if (!output.value) return setToolStatus(status, "请先完成换算。", true); try { await navigator.clipboard.writeText(output.value); setToolStatus(status, "换算表已复制。", false); } catch { setToolStatus(status, "复制失败，请手动复制结果。", true); } });
  const paceQuery = readAndScrubQueryParams(["pace", "unit"]);
  const queryUnit = { "/km": "km", "/mi": "mi", "km/h": "kmh", mph: "mph" }[paceQuery.unit];
  if (paceQuery.pace) {
    value.value = paceQuery.pace;
    if (queryUnit) unit.value = queryUnit;
    calculate();
  }
}

function parseColor(value) {
  const hex = value.match(/^#?([a-f\d]{3}|[a-f\d]{6})$/i);
  if (hex) {
    const raw = hex[1].length === 3 ? hex[1].split("").map((char) => char + char).join("") : hex[1];
    return {
      r: parseInt(raw.slice(0, 2), 16),
      g: parseInt(raw.slice(2, 4), 16),
      b: parseInt(raw.slice(4, 6), 16)
    };
  }

  const rgb = value.match(/^rgba?\(([^)]+)\)$/i);
  if (rgb) {
    const parts = rgb[1].split(",").slice(0, 3).map((part) => Number(part.trim()));
    if (parts.length === 3 && parts.every((part) => Number.isFinite(part) && part >= 0 && part <= 255)) {
      return { r: Math.round(parts[0]), g: Math.round(parts[1]), b: Math.round(parts[2]) };
    }
  }

  const hsl = value.match(/^hsla?\(([^)]+)\)$/i);
  if (hsl) {
    const parts = hsl[1].split(",").slice(0, 3).map((part) => part.trim().replace("%", ""));
    const h = Number(parts[0]);
    const s = Number(parts[1]);
    const l = Number(parts[2]);
    if ([h, s, l].every(Number.isFinite) && s >= 0 && s <= 100 && l >= 0 && l <= 100) {
      return hslToRgb(h, s, l);
    }
  }

  return null;
}

function rgbToHex(r, g, b) {
  return `#${[r, g, b].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

function rgbToHsl(r, g, b) {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const lightness = (max + min) / 2;
  let hue = 0;
  let saturation = 0;

  if (max !== min) {
    const delta = max - min;
    saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    if (max === red) hue = (green - blue) / delta + (green < blue ? 6 : 0);
    if (max === green) hue = (blue - red) / delta + 2;
    if (max === blue) hue = (red - green) / delta + 4;
    hue /= 6;
  }

  return { h: Math.round(hue * 360), s: Math.round(saturation * 100), l: Math.round(lightness * 100) };
}

function hslToRgb(h, s, l) {
  const hue = (((h % 360) + 360) % 360) / 360;
  const saturation = s / 100;
  const lightness = l / 100;

  if (saturation === 0) {
    const value = Math.round(lightness * 255);
    return { r: value, g: value, b: value };
  }

  const q = lightness < 0.5 ? lightness * (1 + saturation) : lightness + saturation - lightness * saturation;
  const p = 2 * lightness - q;
  const channel = (t) => {
    let value = t;
    if (value < 0) value += 1;
    if (value > 1) value -= 1;
    if (value < 1 / 6) return p + (q - p) * 6 * value;
    if (value < 1 / 2) return q;
    if (value < 2 / 3) return p + (q - p) * (2 / 3 - value) * 6;
    return p;
  };

  return {
    r: Math.round(channel(hue + 1 / 3) * 255),
    g: Math.round(channel(hue) * 255),
    b: Math.round(channel(hue - 1 / 3) * 255)
  };
}

function splitCaseWords(value) {
  return String(value)
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    .replace(/[_\-\s]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((word) => word.toLowerCase());
}

function formatCaseWords(words, mode) {
  const titleWords = words.map((word) => word.charAt(0).toUpperCase() + word.slice(1));
  if (mode === "camel") return words[0] + titleWords.slice(1).join("");
  if (mode === "pascal") return titleWords.join("");
  if (mode === "snake") return words.join("_");
  if (mode === "kebab") return words.join("-");
  if (mode === "constant") return words.join("_").toUpperCase();
  if (mode === "title") return titleWords.join(" ");
  if (mode === "upper") return words.join(" ").toUpperCase();
  if (mode === "lower") return words.join(" ");
  return words.join(" ");
}

function base64UrlDecode(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(normalized);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function parseCronField(field, min, max, normalizeWeekday = false) {
  const values = new Set();
  for (const part of field.split(",")) {
    const [rangePart, stepPart] = part.split("/");
    const step = stepPart ? Number(stepPart) : 1;
    if (!Number.isInteger(step) || step <= 0) throw new Error(`字段 ${field} 的步长无效。`);

    let start;
    let end;
    if (rangePart === "*") {
      start = min;
      end = max;
    } else if (rangePart.includes("-")) {
      const [left, right] = rangePart.split("-").map(Number);
      start = left;
      end = right;
    } else {
      start = Number(rangePart);
      end = Number(rangePart);
    }

    if (normalizeWeekday) {
      if (start === 7) start = 0;
      if (end === 7) end = 0;
    }

    if (!Number.isInteger(start) || !Number.isInteger(end) || start < min || start > max || end < min || end > max) {
      throw new Error(`字段 ${field} 超出允许范围 ${min}-${max}。`);
    }

    if (start <= end) {
      for (let value = start; value <= end; value += step) values.add(value);
    } else {
      for (let value = start; value <= max; value += step) values.add(value);
      for (let value = min; value <= end; value += step) values.add(value);
    }
  }
  return values;
}

function nextCronDates(cron, count) {
  const results = [];
  const current = new Date();
  current.setSeconds(0, 0);
  current.setMinutes(current.getMinutes() + 1);
  const limit = new Date(current.getTime() + 366 * 24 * 60 * 60 * 1000);

  while (results.length < count && current <= limit) {
    if (
      cron.minute.has(current.getMinutes()) &&
      cron.hour.has(current.getHours()) &&
      cron.day.has(current.getDate()) &&
      cron.month.has(current.getMonth() + 1) &&
      cron.weekday.has(current.getDay())
    ) {
      results.push(new Date(current));
    }
    current.setMinutes(current.getMinutes() + 1);
  }

  if (results.length === 0) {
    throw new Error("未来一年内没有找到执行时间，请检查日期、月份和星期组合。");
  }
  return results;
}

function createQrMatrix(value) {
  const version = 4;
  const size = 33;
  const dataCapacity = 80;
  const eccLength = 20;
  const bytes = [...new TextEncoder().encode(value)];
  if (bytes.length > 78) {
    throw new Error("当前二维码支持最多 78 字节内容，请缩短文本或链接。");
  }

  const bits = [0, 1, 0, 0, ...numberBits(bytes.length, 8)];
  for (const byte of bytes) bits.push(...numberBits(byte, 8));
  bits.push(...Array(Math.min(4, dataCapacity * 8 - bits.length)).fill(0));
  while (bits.length % 8) bits.push(0);

  const data = [];
  for (let index = 0; index < bits.length; index += 8) {
    data.push(parseInt(bits.slice(index, index + 8).join(""), 2));
  }
  for (let pad = 0; data.length < dataCapacity; pad += 1) {
    data.push(pad % 2 === 0 ? 0xec : 0x11);
  }

  const codewords = [...data, ...createQrEcc(data, eccLength)];
  const modules = Array.from({ length: size }, () => Array(size).fill(null));
  const reserved = Array.from({ length: size }, () => Array(size).fill(false));

  addFinder(0, 0);
  addFinder(size - 7, 0);
  addFinder(0, size - 7);
  addAlignment(26, 26);
  addTiming();
  addDarkModule();
  addFormatInfo();
  addData();

  return modules.map((row) => row.map(Boolean));

  function setModule(row, col, dark, isReserved = true) {
    if (row < 0 || col < 0 || row >= size || col >= size) return;
    modules[row][col] = Boolean(dark);
    if (isReserved) reserved[row][col] = true;
  }

  function addFinder(col, row) {
    for (let y = -1; y <= 7; y += 1) {
      for (let x = -1; x <= 7; x += 1) {
        const xx = col + x;
        const yy = row + y;
        const dark = x >= 0 && x <= 6 && y >= 0 && y <= 6 && (x === 0 || x === 6 || y === 0 || y === 6 || (x >= 2 && x <= 4 && y >= 2 && y <= 4));
        setModule(yy, xx, dark);
      }
    }
  }

  function addAlignment(col, row) {
    for (let y = -2; y <= 2; y += 1) {
      for (let x = -2; x <= 2; x += 1) {
        setModule(row + y, col + x, Math.max(Math.abs(x), Math.abs(y)) !== 1);
      }
    }
  }

  function addTiming() {
    for (let index = 8; index < size - 8; index += 1) {
      setModule(6, index, index % 2 === 0);
      setModule(index, 6, index % 2 === 0);
    }
  }

  function addDarkModule() {
    setModule(4 * version + 9, 8, true);
  }

  function addFormatInfo() {
    const format = "111011111000100".split("").map((bit) => bit === "1");
    const first = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
    const second = [[size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8], [size - 5, 8], [size - 6, 8], [size - 7, 8], [8, size - 8], [8, size - 7], [8, size - 6], [8, size - 5], [8, size - 4], [8, size - 3], [8, size - 2], [8, size - 1]];
    first.forEach(([row, col], index) => setModule(row, col, format[index]));
    second.forEach(([row, col], index) => setModule(row, col, format[index]));
  }

  function addData() {
    const dataBits = codewords.flatMap((codeword) => numberBits(codeword, 8));
    let bitIndex = 0;
    let upward = true;

    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col -= 1;
      for (let step = 0; step < size; step += 1) {
        const row = upward ? size - 1 - step : step;
        for (let offset = 0; offset < 2; offset += 1) {
          const targetCol = col - offset;
          if (reserved[row][targetCol]) continue;
          const rawBit = bitIndex < dataBits.length ? dataBits[bitIndex] : 0;
          const masked = Boolean(rawBit) !== ((row + targetCol) % 2 === 0);
          setModule(row, targetCol, masked, false);
          bitIndex += 1;
        }
      }
      upward = !upward;
    }
  }
}

function numberBits(value, width) {
  return value.toString(2).padStart(width, "0").slice(-width).split("").map((bit) => Number(bit));
}

function createQrEcc(data, length) {
  const generator = createQrGenerator(length);
  const result = Array(length).fill(0);

  for (const byte of data) {
    const factor = byte ^ result.shift();
    result.push(0);
    generator.forEach((coefficient, index) => {
      result[index] ^= qrGfMultiply(coefficient, factor);
    });
  }

  return result;
}

function createQrGenerator(degree) {
  let poly = [1];
  for (let index = 0; index < degree; index += 1) {
    const next = Array(poly.length + 1).fill(0);
    poly.forEach((coefficient, coefficientIndex) => {
      next[coefficientIndex] ^= qrGfMultiply(coefficient, 1);
      next[coefficientIndex + 1] ^= qrGfMultiply(coefficient, qrGfPow(index));
    });
    poly = next;
  }
  return poly.slice(1);
}

function qrGfPow(power) {
  let value = 1;
  for (let index = 0; index < power; index += 1) {
    value = qrGfMultiply(value, 2);
  }
  return value;
}

function qrGfMultiply(left, right) {
  let result = 0;
  let a = left;
  let b = right;
  while (b > 0) {
    if (b & 1) result ^= a;
    a <<= 1;
    if (a & 0x100) a ^= 0x11d;
    b >>= 1;
  }
  return result;
}
