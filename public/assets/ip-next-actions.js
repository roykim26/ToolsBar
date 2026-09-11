(function exposeIpNextActions(root, factory) {
  "use strict";

  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ToolsBarIpNextActions = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createIpNextActions() {
  "use strict";

  function getNavigationContext(search = "") {
    const params = new URLSearchParams(String(search));
    const domain = String(params.get("domain") || "").trim().toLowerCase();
    const validDomain = domain.length <= 253 && /^[a-z0-9.-]+$/.test(domain) && !domain.includes("..");
    return {
      fromDomain: params.get("source") === "domain" && validDomain,
      domain: validDomain ? domain : ""
    };
  }

  function buildNextActions(data = {}, context = {}) {
    if (data.scope !== "public") {
      return [
        {
          href: "/tools/ip-lookup#current-ip",
          label: "查看当前公网 IP",
          description: "该地址属于内网或保留范围，不代表当前网络的公网出口地址。",
          trackingId: "view-current-public-ip"
        },
        {
          href: "/articles/public-ip-vs-private-ip",
          label: "了解公网与内网 IP",
          description: "了解两类地址的用途，以及为什么内网地址没有公网归属地。",
          trackingId: "public-private-ip-guide"
        }
      ];
    }

    const actions = [];
    if (context.fromDomain && context.domain) {
      actions.push({
        href: `/tools/domain-lookup?domain=${encodeURIComponent(context.domain)}`,
        label: "返回域名解析结果",
        description: `继续核对 ${context.domain} 的 DNS 与对应 IP。`,
        trackingId: "return-domain-lookup"
      });
    }

    if (data.type === "IPv6") {
      actions.push(
        {
          href: "/articles/aaaa-record-ipv6-troubleshooting",
          label: "了解 IPv6 与可达性",
          description: "查看 AAAA 记录、IPv6 协议支持和连通性排查要点。",
          trackingId: "ipv6-reachability-guide"
        },
        {
          href: context.fromDomain && context.domain
            ? `/tools/dns-lookup?domain=${encodeURIComponent(context.domain)}`
            : "/tools/dns-lookup",
          label: "检查域名 AAAA 记录",
          description: "从域名侧确认是否发布 IPv6 地址；此入口不代表地址当前一定可达。",
          trackingId: "dns-lookup"
        },
        {
          href: buildSiteCheckHref(context),
          label: "继续网站综合诊断",
          description: buildSiteCheckDescription(context),
          trackingId: "site-check"
        }
      );
      return actions;
    }

    actions.push(
      {
        href: "/articles/reverse-dns-ptr-guide",
        label: "理解 Reverse DNS 结果",
        description: reverseDnsDescription(data.reverseDnsStatus),
        trackingId: "reverse-dns-guide"
      },
      {
        href: context.fromDomain && context.domain
          ? `/tools/domain-lookup?domain=${encodeURIComponent(context.domain)}`
          : "/tools/domain-lookup",
        label: "从域名核对解析 IP",
        description: "输入网站域名，核对 A、AAAA、CNAME 与对应 IP。",
        trackingId: "domain-lookup"
      },
      {
        href: context.fromDomain && context.domain
          ? `/tools/dns-lookup?domain=${encodeURIComponent(context.domain)}`
          : "/tools/dns-lookup",
        label: "查看域名 DNS 记录",
        description: "从域名侧检查 A、AAAA、CNAME、MX、TXT 等公开记录。",
        trackingId: "dns-lookup"
      },
      {
        href: buildSiteCheckHref(context),
        label: "继续网站综合诊断",
        description: buildSiteCheckDescription(context),
        trackingId: "site-check"
      }
    );
    return actions;
  }

  function buildSiteCheckHref(context) {
    return context.fromDomain && context.domain
      ? `/tools/site-check?target=${encodeURIComponent(context.domain)}`
      : "/tools/site-check";
  }

  function buildSiteCheckDescription(context) {
    return context.fromDomain && context.domain
      ? `继续检查 ${context.domain} 的 DNS、HTTP/HTTPS 和 SSL。`
      : "如需排查网站问题，可继续检查 DNS、HTTP/HTTPS 和 SSL。";
  }

  function reverseDnsDescription(status) {
    if (status === "ok") return "当前查询已返回 PTR 主机名，可继续了解它与正向解析的区别。";
    if (status === "timeout") return "本次 PTR 查询超时，可了解 Reverse DNS 的作用与限制。";
    return "本次未返回 PTR 记录，可了解这为何不等于地址不可用。";
  }

  return Object.freeze({ buildNextActions, getNavigationContext });
});
