const path = require("path");
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const { getBundleFilePath } = require("./util");
const config = require("./config");

// Benchmark suites: which workload script runs per target, at which
// collection sizes, and where the JSON report goes (read by rq3/rq4 tables).
const SUITES = {
  // RQ3: Set, Map, WeakSet, WeakMap at growing collection sizes
  collections: {
    workloads: {
      Set: path.join(__dirname, "./workload/set-benchmark-workload.js"),
      Map: path.join(__dirname, "./workload/map-benchmark-workload.js"),
      WeakSet: path.join(__dirname, "./workload/weakset-benchmark-workload.js"),
      WeakMap: path.join(__dirname, "./workload/weakmap-benchmark-workload.js"),
    },
    // RQ3_QUICK=1: two sizes only, for a quick check (see workload/bench.js)
    sizes: process.env.RQ3_QUICK === "1" ? [50, 1000] : [50, 100, 500, 1000, 5000, 10000],
    outputFile: "speed.json",
  },
};

// Time limit of one benchmark process (one target, size, and implementation)
const PROCESS_TIMEOUT_MS = 900000;

// The results a killed benchmark process had finished (see workload/bench.js)
function readPartialResults(file) {
  const names = [];
  const results = [];
  if (!fs.existsSync(file)) return { names, results };
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    try {
      const entry = line ? JSON.parse(line) : {};
      if (entry.names) names.push(...entry.names);
      if (entry.result) results.push(entry.result);
    } catch {
      // a line cut off by the kill
    }
  }
  return { names, results };
}

// --- Color Helpers ---
const fmt = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
};

function computeGeoMean(scores) {
  const valid = scores.filter((hz) => hz != null && isFinite(hz) && hz > 0);
  if (valid.length === 0) return null;
  const sumLog = valid.reduce((acc, val) => acc + Math.log(val), 0);
  return parseFloat(Math.exp(sumLog / valid.length).toFixed(2));
}

async function runSpeedTestForTarget(
  suite,
  targetName,
  n,
  jitless,
  implFilter,
) {
  const workloadScript = suite.workloads[targetName];
  if (!workloadScript) {
    console.error(`No workload script for target '${targetName}'.`);
    return;
  }

  console.log(
    `\n🚀 Speed Test: '${targetName}' (N=${n})${jitless ? " [jitless]" : ""}`,
  );

  const target = config.targets.find((t) => t.name === targetName);
  if (!target) {
    console.error(`Target '${targetName}' not found.`);
    return;
  }

  const impls = implFilter ?? config.implementations;

  // Storage for all results: map[methodName][implName] = { hz, error }
  const aggregatedResults = {};
  const methods = new Set();
  const failedImpls = [];

  const record = (implName, results) =>
    results.forEach((res) => {
      methods.add(res.name);
      if (!aggregatedResults[res.name]) {
        aggregatedResults[res.name] = {};
      }
      aggregatedResults[res.name][implName] = res;
    });

  for (const implName of impls) {
    const bundlePath = getBundleFilePath(target.name, implName);

    process.stdout.write(`   - Benchmarking [${implName}] (N=${n})... `);

    if (!fs.existsSync(bundlePath)) {
      console.log(`${fmt.red}Bundle not found${fmt.reset}`);
      continue;
    }

    const partialDir = fs.mkdtempSync(path.join(os.tmpdir(), "rq3-"));
    const partialFile = path.join(partialDir, "results.jsonl");
    try {
      // --jitless disables all V8 runtime code generation, so the workload
      // (and the polyfill bundle it loads) runs on the interpreter only.
      const output = execFileSync(
        process.execPath,
        [...(jitless ? ["--jitless"] : []), workloadScript, bundlePath, String(n)],
        {
          encoding: "utf-8",
          stdio: ["ignore", "pipe", "pipe"],
          timeout: PROCESS_TIMEOUT_MS,
          env: { ...process.env, BENCH_PARTIAL_FILE: partialFile },
        },
      );

      let results;
      try {
        results = JSON.parse(output.trim());
      } catch (e) {
        throw new Error("Invalid JSON output: " + output);
      }

      console.log(`${fmt.green}Done (${results.length} tests)${fmt.reset}`);

      record(implName, results);
    } catch (e) {
      // Keep what finished; the missing benchmarks are listed as incomplete.
      const partial = readPartialResults(partialFile);
      failedImpls.push(implName);
      partial.names.forEach((name) => methods.add(name));
      record(implName, partial.results);
      const reason =
        e.code === "ETIMEDOUT" ? `Timed out after ${PROCESS_TIMEOUT_MS / 1000}s` : "Error";
      console.log(`${fmt.red}${reason}${fmt.reset} (${partial.results.length} tests finished)`);
      if (e.code !== "ETIMEDOUT") console.log(e);
    } finally {
      fs.rmSync(partialDir, { recursive: true, force: true });
    }
  }

  // --- Build JSON result for this target + size ---
  const sortedMethods = Array.from(methods).sort();
  const jsonResult = { methods: {}, summary: {}, incomplete: {} };

  // implementation -> benchmarks its process did not finish
  failedImpls.forEach((impl) => {
    jsonResult.incomplete[impl] = sortedMethods.filter((m) => !aggregatedResults[m]?.[impl]);
  });

  sortedMethods.forEach((method) => {
    jsonResult.methods[method] = {};
    impls.forEach((impl) => {
      const res = aggregatedResults[method]?.[impl];
      jsonResult.methods[method][impl] = res
        ? { hz: res.hz, hzSamples: res.hzSamples, trials: res.trials }
        : null;
    });
  });

  impls.forEach((impl) => {
    const scores = sortedMethods
      .map((method) => aggregatedResults[method]?.[impl]?.hz)
      .filter((hz) => hz != null);

    // a mean over a part of the benchmarks would not be comparable
    const geoMean = failedImpls.includes(impl) ? null : computeGeoMean(scores);
    jsonResult.summary[impl] = geoMean != null ? { geoMean } : null;
  });

  return jsonResult;
}

async function runSpeedTest(
  suiteName = "collections",
  { jitless = false, impls = null } = {},
) {
  const suite = SUITES[suiteName];
  if (!suite) {
    throw new Error(
      `Unknown speed suite: "${suiteName}". Use one of: ${Object.keys(SUITES).join(", ")}.`,
    );
  }

  if (impls) {
    const unknown = impls.filter((i) => !config.implementations.includes(i));
    if (unknown.length > 0) {
      throw new Error(
        `Unknown implementation(s): ${unknown.join(", ")}. ` +
          `Available: ${config.implementations.join(", ")}.`,
      );
    }
  }

  const jsonReport = { targets: {} };

  for (const targetName of Object.keys(suite.workloads)) {
    jsonReport.targets[targetName] = {};

    for (const n of suite.sizes) {
      const result = await runSpeedTestForTarget(
        suite,
        targetName,
        n,
        jitless,
        impls,
      );
      if (result) {
        jsonReport.targets[targetName][n] = result;
      }
    }
  }

  // --- Output to JSON File ---
  const outputFileName = jitless
    ? suite.outputFile.replace(/\.json$/, "-jitless.json")
    : suite.outputFile;
  const outputDir = path.resolve(process.cwd(), "output");
  const outputFile = path.join(outputDir, outputFileName);

  try {
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    fs.writeFileSync(outputFile, JSON.stringify(jsonReport, null, 2), "utf8");
    console.log(`\n💾 Speed results saved to: ./output/${outputFileName}\n`);
  } catch (err) {
    console.error(`\n❌ Failed to write JSON output: ${err.message}\n`);
  }
}

module.exports = runSpeedTest;
