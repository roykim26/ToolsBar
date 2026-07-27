(function bootstrapHttpStatusData(root) {
  "use strict";

  const statuses = [
    status(200, "OK", "请求成功，服务器返回了预期内容。", ["资源正常存在", "接口处理成功"], ["继续检查响应内容是否符合业务预期", "对可缓存资源确认缓存策略"]),
    status(201, "Created", "请求成功，并创建了新的资源。", ["POST 创建资源成功", "服务端完成持久化"], ["检查 Location 响应头或返回的资源 ID", "避免客户端重复提交"]),
    status(204, "No Content", "请求成功，但响应没有正文。", ["删除或更新操作成功", "接口设计为只返回状态"], ["客户端不要继续解析 JSON 正文", "确认操作结果是否需要后续刷新"]),
    status(206, "Partial Content", "服务器返回了请求资源的一部分。", ["客户端发送了 Range 请求", "视频或大文件分段下载"], ["检查 Content-Range 是否正确", "确认缓存和断点续传逻辑"]),
    status(301, "Moved Permanently", "资源已永久移动到新的 URL。", ["网站改版或域名迁移", "HTTP 永久跳转到 HTTPS", "规范化尾斜杠或主域名"], ["确认 Location 指向最终永久地址", "更新站内链接和 Sitemap", "避免连续多跳或重定向循环"]),
    status(302, "Found", "资源临时位于另一个 URL。", ["登录或地区跳转", "临时活动页切换", "网关临时路由"], ["确认跳转确实是临时行为", "检查客户端是否意外把 POST 改为 GET", "避免将长期迁移一直保留为 302"]),
    status(303, "See Other", "应使用 GET 请求访问 Location 指向的资源。", ["表单提交后跳转结果页", "异步任务返回查看地址"], ["使用 GET 打开 Location", "检查提交动作是否已成功完成"]),
    status(304, "Not Modified", "缓存资源仍然有效，服务器不返回正文。", ["If-None-Match 与 ETag 匹配", "If-Modified-Since 未发现更新"], ["客户端应使用本地缓存正文", "检查 ETag、Last-Modified 和 Cache-Control 是否一致"]),
    status(307, "Temporary Redirect", "临时重定向，并要求保留原请求方法和正文。", ["临时服务切换", "API 网关路由"], ["确认客户端能重放请求正文", "敏感请求跳转时检查目标域名"]),
    status(308, "Permanent Redirect", "永久重定向，并要求保留原请求方法和正文。", ["API 地址永久迁移", "HTTP 永久切换 HTTPS"], ["更新客户端固定地址", "确认 POST 等方法在目标站点安全处理"]),
    status(400, "Bad Request", "服务器无法理解或校验当前请求。", ["JSON 或参数格式错误", "缺少必填字段", "URL、请求头或请求体不符合接口约定"], ["查看接口返回的字段错误信息", "对照文档检查参数类型和编码", "保存原始请求用于复现"]),
    status(401, "Unauthorized", "请求缺少有效身份凭证。", ["Token 缺失、过期或格式错误", "Cookie 会话失效", "认证方案或签名不正确"], ["重新登录或刷新令牌", "检查 Authorization 格式", "不要把敏感令牌记录到公开日志"]),
    status(403, "Forbidden", "服务器理解请求，但拒绝当前身份访问。", ["账号权限不足", "IP、地区或防火墙策略阻止", "CSRF、来源或对象权限校验失败"], ["确认账号角色和资源权限", "检查网关/WAF 日志", "不要通过反复重试绕过权限控制"]),
    status(404, "Not Found", "服务器找不到请求的资源。", ["URL 或路由拼写错误", "资源已删除或尚未发布", "反向代理没有匹配到后端路由"], ["核对路径、大小写和查询参数", "检查部署产物和路由配置", "永久删除内容可评估返回 410"]),
    status(405, "Method Not Allowed", "当前资源不允许使用该 HTTP 方法。", ["把 GET 写成 POST 或相反", "服务端路由未注册该方法", "CORS 预检涉及的方法未允许"], ["查看 Allow 响应头", "对照接口文档修正请求方法", "检查代理是否拦截 OPTIONS"]),
    status(408, "Request Timeout", "服务器等待客户端发送请求时超时。", ["网络缓慢或连接中断", "请求体上传时间过长", "服务器超时配置较短"], ["缩小请求体并重试", "检查客户端和代理超时配置", "对非幂等请求确认是否已执行"]),
    status(409, "Conflict", "请求与资源当前状态发生冲突。", ["版本号或乐观锁不一致", "资源已存在", "并发更新冲突"], ["重新读取最新资源后再提交", "使用幂等键避免重复创建", "向用户展示可解决的冲突信息"]),
    status(410, "Gone", "资源已永久删除，并且不会恢复。", ["内容主动下线", "旧 API 或文件永久移除"], ["移除失效链接和索引入口", "提供替代资源或迁移说明"]),
    status(413, "Content Too Large", "请求体超过服务器允许的大小。", ["上传文件过大", "代理和应用大小限制不一致"], ["压缩或分片上传", "统一网关与应用的大小限制", "不要盲目提高全局限制"]),
    status(415, "Unsupported Media Type", "服务器不支持请求正文的媒体类型。", ["Content-Type 设置错误", "发送格式与接口约定不一致"], ["检查 Content-Type 和字符集", "按接口要求序列化 JSON、表单或文件"]),
    status(422, "Unprocessable Content", "请求语法正确，但业务字段无法处理。", ["字段校验失败", "业务规则不满足", "关联资源不存在"], ["逐项展示字段错误", "对照业务规则修正数据", "避免把校验错误统一返回 500"]),
    status(429, "Too Many Requests", "请求频率超过服务端限制。", ["短时间请求过多", "并发任务没有节流", "共享 IP 或账号触发配额"], ["读取 Retry-After 后退避重试", "增加缓存、合并请求或限制并发", "避免无间隔自动重试"]),
    status(500, "Internal Server Error", "服务器处理请求时发生未预期错误。", ["未捕获异常", "依赖或数据异常", "部署配置缺失"], ["根据请求 ID 查服务端日志", "保护敏感错误详情", "修复后补充回归测试和监控"]),
    status(501, "Not Implemented", "服务器不支持完成请求所需的功能。", ["HTTP 方法未实现", "协议能力尚未支持"], ["确认服务版本和能力范围", "使用受支持的方法或升级服务"]),
    status(502, "Bad Gateway", "网关从上游服务获得了无效响应。", ["上游进程未启动或崩溃", "反向代理地址或端口错误", "TLS、DNS 或协议不匹配"], ["检查网关和上游日志", "验证上游健康检查与监听端口", "确认代理超时和 TLS 配置"]),
    status(503, "Service Unavailable", "服务暂时无法处理请求。", ["维护或主动下线", "过载、限流或无健康实例", "依赖服务不可用"], ["遵循 Retry-After 稍后重试", "检查容量、健康检查和熔断状态", "向用户提供明确的临时故障提示"]),
    status(504, "Gateway Timeout", "网关等待上游响应超时。", ["上游查询或计算过慢", "网络连接异常", "各层超时配置不一致"], ["定位最慢的上游调用", "优化查询并设置合理超时", "谨慎重试非幂等请求"]),
    status(505, "HTTP Version Not Supported", "服务器不支持请求使用的 HTTP 版本。", ["客户端或代理使用了不兼容协议", "网关协议配置错误"], ["使用服务器支持的 HTTP 版本", "检查代理协议协商和升级配置"])
  ];

  function status(code, name, meaning, causes, advice) {
    return Object.freeze({ code, name, meaning, causes, advice });
  }

  const api = Object.freeze({
    statuses: Object.freeze(statuses),
    priorityCodes: Object.freeze([301, 302, 304, 400, 401, 403, 404, 429, 500, 502, 503, 504]),
    getByCode(code) {
      return statuses.find((item) => item.code === Number(code)) || null;
    }
  });

  root.ToolsBarHttpStatusCodes = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
