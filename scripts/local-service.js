const fs = require("node:fs");
const path = require("node:path");
const { spawn, spawnSync } = require("node:child_process");

const root = path.join(__dirname, "..");
const runDir = path.join(root, ".local");
const logsDir = path.join(root, "logs");
const pidFile = path.join(runDir, "toolsbar.pid");
const outLog = path.join(logsDir, "local-out.log");
const errorLog = path.join(logsDir, "local-error.log");
const serverScript = path.join(root, "server.js");

const action = process.argv[2];

if (!["start", "stop", "restart", "status"].includes(action)) {
  console.log("Usage: node scripts/local-service.js <start|stop|restart|status>");
  process.exit(1);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

async function main() {
  if (action === "start") {
    start();
    return;
  }

  if (action === "stop") {
    stop();
    return;
  }

  if (action === "restart") {
    stop({ quietWhenStopped: true });
    start();
    return;
  }

  status();
}

function start() {
  const currentPid = readPid();
  if (currentPid && isRunning(currentPid)) {
    console.log(`ToolsBar local server is already running. PID: ${currentPid}`);
    return;
  }

  ensureDirs();

  const out = fs.openSync(outLog, "a");
  const err = fs.openSync(errorLog, "a");
  const child = spawn(process.execPath, [serverScript], {
    cwd: root,
    detached: true,
    stdio: ["ignore", out, err],
    env: {
      ...process.env,
      NODE_ENV: process.env.NODE_ENV || "development"
    }
  });

  child.unref();
  fs.writeFileSync(pidFile, String(child.pid));

  console.log(`ToolsBar local server started. PID: ${child.pid}`);
  console.log("Default URL: http://localhost:3000");
  console.log(`Logs: ${outLog}`);
}

function stop(options = {}) {
  const pid = readPid();
  if (!pid) {
    if (!options.quietWhenStopped) {
      console.log("ToolsBar local server is not running.");
    }
    return;
  }

  if (!isRunning(pid)) {
    removePidFile();
    if (!options.quietWhenStopped) {
      console.log("ToolsBar local server was not running. Removed stale PID file.");
    }
    return;
  }

  const result = process.platform === "win32"
    ? spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "pipe" })
    : spawnSync("kill", [String(pid)], { stdio: "pipe" });

  removePidFile();

  if (result.status === 0) {
    console.log(`ToolsBar local server stopped. PID: ${pid}`);
    return;
  }

  const details = result.stderr?.toString().trim() || result.stdout?.toString().trim();
  throw new Error(`Failed to stop ToolsBar local server. ${details}`);
}

function status() {
  const pid = readPid();
  if (pid && isRunning(pid)) {
    console.log(`ToolsBar local server is running. PID: ${pid}`);
    console.log("Default URL: http://localhost:3000");
    return;
  }

  if (pid) {
    removePidFile();
  }
  console.log("ToolsBar local server is not running.");
}

function readPid() {
  if (!fs.existsSync(pidFile)) {
    return null;
  }

  const value = Number(fs.readFileSync(pidFile, "utf8").trim());
  return Number.isInteger(value) && value > 0 ? value : null;
}

function isRunning(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return false;
  }
}

function ensureDirs() {
  fs.mkdirSync(runDir, { recursive: true });
  fs.mkdirSync(logsDir, { recursive: true });
}

function removePidFile() {
  fs.rmSync(pidFile, { force: true });
}
