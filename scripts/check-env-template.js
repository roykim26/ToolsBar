const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..");
const DEFAULT_FILE = path.join(ROOT, ".env.example");

// 允许出现在模板里的公开值：URL、数字、布尔、短词语都不匹配下面的密钥形态
const PLACEHOLDER = /<[^>]*>|placeholder|example|your[-_]?|yourserver|your-server|xxx|change|replace|todo|demo|sample|你的|请填|待填/i;
const SECRET_SHAPES = [
  { name: "32 位以上十六进制密钥（Bing Webmaster / MD5 形态）", re: /^[0-9a-f]{32,}$/i },
  { name: "飞书 open_id（ou_ 前缀）", re: /^ou_[0-9a-f]{8,}$/i },
  { name: "OpenAI 风格密钥（sk- 前缀）", re: /\bsk-[A-Za-z0-9_-]{16,}/ },
  { name: "AWS Access Key（AKIA/ASIA 前缀）", re: /\b(AKIA|ASIA)[A-Z0-9]{16}\b/ },
  { name: "GitHub Token（ghp_/gho_/ghs_ 前缀）", re: /\bgh[pousr]_[A-Za-z0-9]{20,}/ },
  { name: "JWT（eyJ 开头的三段式）", re: /^eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/ },
  { name: "私钥块", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: "高熵长串（40 位以上无空白的字母数字混合）", re: /^[A-Za-z0-9+/=_-]{40,}$/ }
];

function classify(key, value) {
  const v = value.trim();
  if (v === "") return null;
  if (PLACEHOLDER.test(v)) return null;
  for (const shape of SECRET_SHAPES) {
    if (shape.re.test(v)) return shape.name;
  }
  // SSH 目标：user@真实主机（IP 或带点域名）才是真值
  if (/^[A-Za-z0-9._-]+@[^@\s]+$/.test(v)) {
    const host = v.split("@").pop();
    const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
    const looksDomain = /^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(host) && !isIp;
    if (isIp || looksDomain) return "SSH 目标指向真实主机（user@IP 或 user@域名）";
  }
  return null;
}

function mask(value) {
  const v = value.trim();
  if (v.length <= 6) return "*".repeat(v.length);
  return `${v.slice(0, 2)}${"*".repeat(Math.max(3, v.length - 4))}${v.slice(-2)}（长度 ${v.length}）`;
}

function parseLines(raw) {
  return raw.split(/\r?\n/).map((line, index) => {
    const trimmed = line.trim();
    const commented = trimmed.startsWith("#");
    const body = commented ? trimmed.replace(/^#+\s*/, "") : trimmed;
    const eq = body.indexOf("=");
    if (eq <= 0) return { index, line: index + 1, key: null };
    const key = body.slice(0, eq).trim();
    if (!/^[A-Z][A-Z0-9_]*$/.test(key)) return { index, line: index + 1, key: null };
    return { index, line: index + 1, key, value: body.slice(eq + 1), commented };
  });
}

function checkFile(file) {
  assert.ok(fs.existsSync(file), `模板文件不存在：${file}`);
  const entries = parseLines(fs.readFileSync(file, "utf8")).filter((entry) => entry.key);
  assert.ok(entries.length > 0, `${path.basename(file)} 里没有可识别的 KEY=VALUE 行`);

  const violations = [];
  for (const entry of entries) {
    const reason = classify(entry.key, entry.value);
    if (reason) {
      violations.push({ line: entry.line, key: entry.key, reason, commented: entry.commented, masked: mask(entry.value) });
    }
  }
  return { entries, violations };
}

function checkGitHygiene() {
  const gitignore = path.join(ROOT, ".gitignore");
  assert.ok(fs.existsSync(gitignore), ".gitignore 不存在");
  const ignored = fs
    .readFileSync(gitignore, "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .some((line) => line === ".env" || line === "/.env" || line === ".env*");
  assert.ok(ignored, ".gitignore 必须包含 .env（真实配置不入库）");

  let tracked = "";
  try {
    tracked = execFileSync("git", ["ls-files", "--error-unmatch", ".env"], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    });
  } catch {
    tracked = "";
  }
  assert.equal(tracked.trim(), "", ".env 被 git 跟踪了，必须从索引中移除（git rm --cached .env）");
}

function report(violations, file) {
  const lines = violations.map(
    (item) =>
      `  ${path.basename(file)}:${item.line}  ${item.key}  ->  ${item.reason}` +
      `${item.commented ? "（写在注释里也算泄露）" : ""}  值：${item.masked}`
  );
  return `模板中出现疑似真实凭据，git 历史不可撤销，请改成占位符：\n${lines.join("\n")}\n` +
    "占位符写法示例：KEY=<your-key> 或留空，并在上方注释说明来源。";
}

function main() {
  const fileArgIndex = process.argv.indexOf("--file");
  const file = fileArgIndex > 0 ? path.resolve(process.argv[fileArgIndex + 1] || "") : DEFAULT_FILE;

  const { entries, violations } = checkFile(file);
  if (violations.length > 0) {
    console.error(report(violations, file));
    process.exit(1);
  }
  checkGitHygiene();
  console.log(
    `Env template check passed: ${entries.length} variables scanned, 0 real credentials, .env ignored and untracked.`
  );
}

if (require.main === module) main();

module.exports = { classify, mask, parseLines, SECRET_SHAPES };
