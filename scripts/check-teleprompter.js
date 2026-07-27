const fs = require("node:fs");
const path = require("node:path");
const engine = require("../public/assets/teleprompter-engine");

const root = path.join(__dirname, "..");

run();

function run() {
  const defaults = engine.normalizeSettings();
  assert(defaults.speed === 55, "Default speed is incorrect.");
  assert(defaults.fontSize === 48, "Default font size is incorrect.");
  assert(defaults.lineHeight === 1.6, "Default line height is incorrect.");
  assert(defaults.contentWidth === 78, "Default content width is incorrect.");
  assert(defaults.textColor === "#f8fafc" && defaults.backgroundColor === "#071015", "Default colors are incorrect.");

  const clamped = engine.normalizeSettings({
    speed: 999,
    fontSize: 1,
    lineHeight: 4,
    contentWidth: 20,
    textColor: "#ABCDEF",
    backgroundColor: "invalid",
    mirrored: 1
  });
  assert(clamped.speed === 240, "Speed upper limit failed.");
  assert(clamped.fontSize === 24, "Font size lower limit failed.");
  assert(clamped.lineHeight === 2.6, "Line height upper limit failed.");
  assert(clamped.contentWidth === 40, "Content width lower limit failed.");
  assert(clamped.textColor === "#abcdef", "Color normalization failed.");
  assert(clamped.backgroundColor === "#071015", "Invalid color fallback failed.");
  assert(clamped.mirrored === true, "Mirror setting normalization failed.");

  assert(engine.nextScrollPosition(10, 50, 100, 500) === 15, "Frame scrolling calculation failed.");
  assert(engine.nextScrollPosition(490, 100, 1000, 500) === 500, "Scroll end clamping failed.");
  assert(engine.nextScrollPosition(-10, 55, -20, 500) === 0, "Negative scroll inputs must be clamped.");
  assert(engine.nextScrollPosition(0, 240, 1000, 500) === 60, "Long animation gaps must be capped.");

  const shortcuts = {
    " ": ["toggle", undefined],
    ArrowUp: ["speed", 5],
    ArrowDown: ["speed", -5],
    ArrowLeft: ["scroll", -90],
    ArrowRight: ["scroll", 90],
    Escape: ["exit-fullscreen", undefined],
    r: ["restart", undefined],
    R: ["restart", undefined]
  };
  for (const [key, [type, delta]] of Object.entries(shortcuts)) {
    const action = engine.mapShortcut(key);
    assert(action?.type === type && action.delta === delta, `Shortcut mapping failed for ${key}.`);
  }
  assert(engine.mapShortcut("x") === null, "Unknown shortcuts should be ignored.");
  assert(engine.isEditingTarget({ tagName: "TEXTAREA" }), "Textarea should suppress shortcuts.");
  assert(engine.isEditingTarget({ tagName: "INPUT" }), "Input should suppress shortcuts.");
  assert(!engine.isEditingTarget({ tagName: "DIV", isContentEditable: false }), "Display area should allow shortcuts.");

  const controller = fs.readFileSync(path.join(root, "public", "assets", "teleprompter.js"), "utf8");
  const page = fs.readFileSync(path.join(root, "public", "teleprompter.html"), "utf8");
  const styles = fs.readFileSync(path.join(root, "public", "assets", "styles.css"), "utf8");
  for (const token of [
    "requestAnimationFrame",
    "requestFullscreen",
    "fullscreenchange",
    "pointerdown",
    "pointermove",
    "localStorage.setItem",
    "file.text()",
    "MAX_FILE_SIZE",
    "engine.mapShortcut",
    "engine.nextScrollPosition"
  ]) {
    assert(controller.includes(token), `Teleprompter controller is missing ${token}.`);
  }
  assert(controller.includes("content.textContent ="), "Script rendering must use textContent.");
  assert(!controller.includes("content.innerHTML"), "Script content must not be rendered as HTML.");
  assert(
    /\.teleprompter-stage\s*\{[\s\S]*?height:\s*690px;/.test(styles),
    "The stage needs a bounded height so long scripts create an internal scroll area."
  );
  assert(
    /@media \(max-width:\s*680px\)[\s\S]*?\.teleprompter-stage\s*\{[\s\S]*?height:\s*72vh;/.test(styles),
    "The mobile stage height rule is missing."
  );
  for (const id of [
    "teleprompterScript",
    "teleprompterPlay",
    "teleprompterRestart",
    "teleprompterFullscreen",
    "teleprompterMirror",
    "teleprompterImport",
    "teleprompterSpeed",
    "teleprompterFontSize",
    "teleprompterLineHeight",
    "teleprompterWidth",
    "teleprompterTextColor",
    "teleprompterBackgroundColor"
  ]) {
    assert(page.includes(`id="${id}"`), `Teleprompter page is missing ${id}.`);
  }

  console.log("Teleprompter checks passed: settings, scrolling, shortcuts, safe rendering, import, touch, mirror, and fullscreen controls.");
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
