const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { classify, mask } = require("./check-env-template");

const ROOT = path.join(__dirname, "..");
const git = (args, opts = {}) =>
  execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 512 * 1024 * 1024, ...opts });

function listCommits() {
  return git(["rev-list", "--all"]).trim().split("\n").filter(Boolean);
}

function grepAll(shas, pattern, paths) {
  try {
    return git(["grep", "-I", "-n", "-E", pattern, ...shas, "--", ...paths]).split("\n").filter(Boolean);
  } catch (error) {
    if (error.status === 1) return [];
    throw error;
  }
}

function parseGrepLine(line) {
  const m = line.match(/^([0-9a-f]{7,40}):([^:]+):(\d+):(.*)$/);
  if (!m) return null;
  return { sha: m[1], file: m[2], line: Number(m[3]), body: m[4] };
}

function valueOf(body) {
  const t = body.trim().replace(/^#+\s*/, "");
  const eq = t.indexOf("=");
  if (eq <= 0) return null;
  const key = t.slice(0, eq).trim();
  if (!/^[A-Z][A-Z0-9_]*$/.test(key)) return null;
  return { key, value: t.slice(eq + 1).trim() };
}

const HIGH_RISK = "(sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|AKIA[A-Z0-9]{16}|ou_[0-9a-f]{8,}|BEGIN [A-Z ]*PRIVATE KEY)";

function scanHistory(shas) {
  const findings = [];
  const paths = [":(exclude)package-lock.json", ":(exclude)public/**"];

  // 1) 高敏前缀（含文档与配置，全历史）
  for (const line of grepAll(shas, HIGH_RISK, paths)) {
    const row = parseGrepLine(line);
    if (!row) continue;
    findings.push({ ...row, masked: mask(row.body.trim().slice(0, 64)) });
  }

  // 2) 已知敏感键的取值
  const sensitive = "(BING_WEBMASTER_KEY|TOOLSBAR_SSH_HOST|TRAFFIC_DIGEST_LARK_OPEN_ID|DEPLOY_SSH_KEY|LARK_OPEN_ID|API_KEY|SECRET)";
  for (const line of grepAll(shas, sensitive, [...paths, "*.md", "*.yml", "*.yaml", "*.example"])) {
    const row = parseGrepLine(line);
    if (!row) continue;
    const kv = valueOf(row.body);
    if (!kv) continue;
    const reason = classify(kv.key, kv.value);
    if (reason) findings.push({ ...row, masked: mask(kv.value), reason });
  }

  return findings;
}

function scanWorkingTree() {
  const envPath = path.join(ROOT, ".env");
  if (!fs.existsSync(envPath)) return { checked: [], hits: [] };
  const env = fs.readFileSync(envPath, "utf8");
  const checked = [];
  const hits = [];
  for (const key of ["BING_WEBMASTER_KEY", "TOOLSBAR_SSH_HOST", "TRAFFIC_DIGEST_LARK_OPEN_ID"]) {
    const line = env.split(/\r?\n/).find((x) => x.trim().startsWith(`${key}=`));
    const value = line ? line.slice(line.indexOf("=") + 1).trim() : "";
    if (!value) continue;
    checked.push(key);
    try {
      const found = git(["grep", "-l", "-F", "--", value]).split("\n").filter(Boolean);
      if (found.length) hits.push({ key, files: found });
    } catch (error) {
      if (error.status !== 1) throw error;
    }
  }
  return { checked, hits };
}

function main() {
  const shas = listCommits();
  const findings = scanHistory(shas);
  const tree = scanWorkingTree();

  console.log(`扫描 ${shas.length} 个提交 + 工作区`);
  if (findings.length) {
    console.log(`\n!! 历史中出现 ${findings.length} 处疑似凭据（值已打码）：`);
    findings.slice(0, 40).forEach((f) => {
      console.log(`  ${f.sha.slice(0, 7)} ${f.file}:${f.line} ${f.reason || "高敏前缀"} ${f.masked}`);
    });
  } else {
    console.log("\n历史扫描：0 处疑似凭据 ✅");
  }

  console.log(`工作区：检查了 ${tree.checked.length} 个本地变量`);
  if (tree.hits.length) {
    tree.hits.forEach((h) => console.log(`  !! ${h.key} 出现在跟踪文件：${h.files.join(", ")}`));
  } else {
    console.log("  真实值未出现在任何跟踪文件 ✅");
  }

  if (findings.length || tree.hits.length) {
    console.log("\n处置：轮换对应密钥（git 历史不可撤销），再清理工作区副本。");
    process.exit(1);
  }
  console.log("\n结论：历史与工作区均未发现真实凭据。");
}

main();
