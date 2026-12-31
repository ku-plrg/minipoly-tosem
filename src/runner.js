const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const { availableParallelism } = require("os");

const { TEST262_DIR, PROJECT_ROOT } = require("./config");

// re-reads the harness's intrinsics table after the bundle (see the file)
const REFRESH_INTRINSICS = path.join(__dirname, "refresh-intrinsics.js");

// One line per executed test: Test262 runs a file once per scenario (default
// and strict mode), so a (test, scenario) pair identifies a result.
const RECORD_HEADER = "target\ttest\tscenario\tresult\tmessage\n";
const oneLine = (s) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, 300);

function formatRecords(targetName, results) {
  return results
    .map((r) =>
      [
        targetName,
        r.file,
        r.scenario,
        r.result.pass ? "pass" : "fail",
        r.result.pass ? "" : oneLine(r.result.message),
      ].join("\t") + "\n")
    .join("");
}

// output/tests/<implementation>.tsv
function recordResults(implName, targetName, results) {
  const dir = path.resolve(PROJECT_ROOT, "output", "tests");
  const file = path.join(dir, `${implName}.tsv`);
  fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(file)) fs.writeFileSync(file, RECORD_HEADER);
  fs.appendFileSync(file, formatRecords(targetName, results));
}

module.exports = function runTests(bundlePath, testPattern, testConfig) {
  // Extract configuration names to create specific log folders
  const { implName, targetName } = testConfig || {};

  const fullTestPath = path.join(TEST262_DIR, testPattern);
  const tempResultFile = path.resolve(
    PROJECT_ROOT,
    `_temp_results_${Date.now()}.json`,
  );

  // Ensure the bundle actually exists before running
  if (!fs.existsSync(bundlePath)) {
    return { description: "No Bundle", speed: "-", rawResults: [] };
  }

  const cmd = `npx test262-harness --host-type=node --host-path=${process.execPath} --host-args='--unhandled-rejections=none' --threads=${availableParallelism()} --reporter=json --prelude "${bundlePath}" --prelude "${REFRESH_INTRINSICS}" "${fullTestPath}" > "${tempResultFile}"`;
  // console.log(cmd);

  const start = performance.now();
  try {
    execSync(cmd, { stdio: "ignore" });
  } catch (e) {
    /* ignore harness exit codes */
  }
  const end = performance.now();

  let results = [];
  try {
    if (fs.existsSync(tempResultFile)) {
      results = JSON.parse(fs.readFileSync(tempResultFile, "utf-8"));
      fs.unlinkSync(tempResultFile);
    }
  } catch (e) {
    return { description: "Parse Err", speed: "-", rawResults: [] };
  }

  // Create a structured log path: logs/<implName>/<targetName>/
  const safeImpl = implName || "unknown_impl";
  const safeTarget = targetName || "unknown_target";
  const logDir = path.resolve(PROJECT_ROOT, "logs", safeImpl, safeTarget);

  // Create the specific directory if it doesn't exist
  if (results.filter((r) => !r.result.pass).length > 0) {
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
  }

  recordResults(safeImpl, safeTarget, results);

  results.forEach((test) => {
    if (!test.result.pass) {
      // Create a filename safe for the filesystem
      const safeFilename = `${test.file}.${test.scenario}`.replace(/[\/\\\s]/g, "_") + ".log";
      const logFilePath = path.join(logDir, safeFilename);

      const logContent = [
        `FILE: ${test.file}`,
        `SCENARIO: ${test.scenario}`,
        `IMPL: ${safeImpl}`,
        `TARGET: ${safeTarget}`,
        `ERROR MESSAGE: ${test.result.message}`,
        `---------------------------------------------------`,
        `RAW JSON:`,
        JSON.stringify(test, null, 2),
      ].join("\n");

      fs.writeFileSync(logFilePath, logContent);
    }
  });
  // --- END: Log Failed Tests ---

  const passed = results.filter((r) => r.result.pass).length;
  const total = results.length;
  const percentage = total === 0 ? 0 : ((passed / total) * 100).toFixed(2);

  return {
    passed: passed,
    total: total,
    description: `${percentage}% (${passed}/${total})`,
    speed: (end - start).toFixed(0),
    rawResults: results,
  };
};

module.exports.formatRecords = formatRecords;
module.exports.RECORD_HEADER = RECORD_HEADER;
