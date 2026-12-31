// Parse CLI arguments early (before requiring config, which reads TARGETS_PATH env var)
const path = require("path");

const args = process.argv.slice(2);
const mode = args[0] || "all"; // 'build', 'test', 'all', 'speed'
const PROJECT_ROOT = process.cwd();

const DEFAULT_TARGETS_BY_MODE = {
  speed: path.join(PROJECT_ROOT, "config/targets/speed-benchmark/collections"),
};

// Parse --filter / -f, --targets, and --impls options
let filter = null;
let impls = null;
for (let i = 1; i < args.length; i++) {
  if ((args[i] === "--filter" || args[i] === "-f") && args[i + 1]) {
    filter = args[i + 1];
    i++;
  } else if (args[i] === "--targets" && args[i + 1]) {
    process.env.TARGETS_PATH = args[i + 1];
    i++;
  } else if (args[i] === "--impls" && args[i + 1]) {
    // Comma-separated implementation names to benchmark (speed modes only);
    // defaults to every implementation found in the target sources.
    impls = args[i + 1]
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    i++;
  }
}

if (!process.env.TARGETS_PATH && DEFAULT_TARGETS_BY_MODE[mode]) {
  process.env.TARGETS_PATH = DEFAULT_TARGETS_BY_MODE[mode];
}

const runBuilds = require("./bundle");
const runTests = require("./test");
const runSpeedTest = require("./speed-test");
const config = require("./config");

// Apply filter to config.targets (for non-compat modes)
if (filter) {
  const filtered = config.filterTargets(filter);
  if (filtered.length === 0) {
    console.error(`No targets matched filter: "${filter}"`);
    process.exit(1);
  }
  config.targets = filtered;
  console.log(`🔍 Filter: "${filter}" → ${filtered.length} target(s)\n`);
}

(async () => {
  try {
    if (mode === "build" || mode === "all") {
      await runBuilds();
    }

    if (mode === "test" || mode === "all") {
      await runTests();
    }

    if (mode === "speed") {
      await runSpeedTest("collections", { impls });
    }

    const MODES = [
      "build",
      "test",
      "all",
      "speed",
    ];
    if (!MODES.includes(mode)) {
      console.error(
        `Unknown command: "${mode}". Use one of: ${MODES.map((m) => `"${m}"`).join(", ")}.`,
      );
      process.exit(1);
    }
  } catch (err) {
    console.error("Fatal Error:", err);
    process.exit(1);
  }
})();
