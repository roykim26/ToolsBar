const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { classify, mask } = require("./check-env-template");

const ROOT = path.join(__dirname, "..");
const git = (args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
const HIGH_RISK = /(sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|AKIA[A-Z0-9]{16}|ou_[0-9a-f]{8,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/;
const SKIP = /^(package-lock\.json|public\/.*\.(png|jpg|jpeg|gif|webp|ico|woff2?|ttf))$/i;

function localRealValues() {
  const envPath = path.join(ROOT, ".env");
  if (!fs.existsSync(envPath)) return [];
  return fs
    .readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .map((line) => {
      const idx = line.indexOf("=");
      if (idx <= 0) return "";
      return line.slice(idx + 1).trim();
    })
    .filter((value) => value.length >= 12);
}

function main() {
  const staged = git(["diff", "--cached", "--name-only", "--diff-filter=ACM"]).split("\n").filter(Boolean);
  if (!staged.length) return 0;

  const realValues = localRealValues();
  const findings = [];
  for (const file of staged) {
    if (SKIP.test(file)) continue;
    let content = "";
    try {
      content = git(["show", `:${file}`]);
    } catch {
      continue;
    }
    content.split(/\r?\n/).forEach((line, index) => {
      const t = line.trim();
      if (!t) return;
      const eq = t.indexOf("=");
      if (eq > 0) {
        const key = t.slice(0, eq).replace(/^#+\s*/, "").trim();
        if (/^[A-Z][A-Z0-9_]*$/.test(key)) {
          const reason = classify(key, t.slice(eq + 1));
          if (reason) findings.push({ file, line: index + 1, key, reason, masked: mask(t.slice(eq + 1)) });
        }
      }
      const hit = t.match(HIGH_RISK);
      if (hit) findings.push({ file, line: index + 1, key: "(高敏前缀)", reason: "命中高敏前缀", masked: mask(hit[1]) });
      for (const value of realValues) {
        if (t.includes(value)) {
          findings.push({ file, line: index + 1, key: "(本地 .env 真实值)", reason: "包含本地真实配置值", masked: mask(value) });
          break;
        }
      }
    });
  }

  const uniq = new Map();
  findings.forEach((f) => uniq.set(`${f.file}:${f.line}:${f.key}`, f));
  const list = [...uniq.values()];
  if (!list.length) {
    console.log(`pre-commit: ${staged.length} 个暂存文件未发现凭据 ✅`);
    return 0;
  }
  console.error("pre-commit 拦截：暂存内容里出现疑似真实凭据（值已打码，不要用 --no-verify 绕过）：");
  list.slice(0, 30).forEach((f) => console.error(`  ${f.file}:${f.line}  ${f.key}  ${f.reason}  ${f.masked}`));
  console.error("处置：改成占位符（KEY=<your-key>）或从暂存区移除该文件。");
  return 1;
}

process.exitCode = main();
