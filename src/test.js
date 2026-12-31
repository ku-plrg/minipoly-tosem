const fs = require("fs");
const path = require("path");
const Table = require("cli-table3");
const config = require("./config");
const runTestRunner = require("./runner");
const { getBundleFilePath } = require("./util");

// --- Color Helpers (ANSI) ---
const fmt = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  grey: "\x1b[90m",
  dim: "\x1b[2m", // Added dim for "grey-ish" effects
};

const color = (text, type) => `${fmt[type] || ""}${text}${fmt.reset}`;

// Special "native" implementation: runs tests against the raw engine
// with no polyfill and no delete — measures the native baseline.
const NATIVE_IMPL = "native";
const NATIVE_PRELUDE = path.resolve(process.cwd(), "scripts/_native_empty.js");
async function runTests() {
  console.log("🧪 Starting Test Phase...");

  const impls = [NATIVE_IMPL, ...config.implementations];

  // the runner appends to these files
  fs.rmSync(path.resolve(config.PROJECT_ROOT, "output", "tests"), { recursive: true, force: true });

  const table = new Table({
    head: [
      { content: "#", rowSpan: 2, vAlign: "center" },
      { content: "Target", rowSpan: 2, vAlign: "center" },
      { content: "Correctness", colSpan: impls.length, hAlign: "center" },
      { content: "Size (KB)", colSpan: impls.length, hAlign: "center" },
    ],
    style: { head: ["cyan"], border: ["grey"] },
  });

  table.push([...impls, ...impls]);

  // -- Data Accumulators for CLI Table --
  const totalSize = new Array(impls.length).fill(0);
  const validCounts = new Array(impls.length).fill(0);
  const sumPassed = new Array(impls.length).fill(0);
  const sumTotalTests = new Array(impls.length).fill(0);

  // -- JSON Report Accumulator --
  const jsonReport = {
    implementations: impls,
    targets: [],
    summary: {}
  };

  for (const [idx, target] of config.targets.entries()) {
    console.log(`\n🔹 Testing: ${target.name}`);

    // Store raw data to calculate min/max later
    const rawData = [];
    let rowHasFailure = false;

    for (let i = 0; i < impls.length; i++) {
      const implName = impls[i];
      // For "native", use the empty prelude (no delete, no polyfill)
      const bundlePath = implName === NATIVE_IMPL
        ? NATIVE_PRELUDE
        : getBundleFilePath(target.name, implName);

      const entry = {
        implName,
        correctStr: "-",
        correctVal: -1, // -1 indicates missing/error
        passed: 0,
        total: 0,
        sizeStr: "-",
        sizeVal: Infinity,
        speedMs: null,
      };

      // Check if bundle exists
      if (!fs.existsSync(bundlePath)) {
        process.stdout.write(
          `   - [${implName}] Bundle not found (skipping)\n`,
        );
        rawData.push(entry);
        continue;
      }

      // Get Size from disk
      const sizeBytes = fs.statSync(bundlePath).size;
      const sizeKB = parseFloat((sizeBytes / 1024).toFixed(2));
      entry.sizeVal = sizeKB;
      entry.sizeStr = sizeKB.toFixed(2);

      // Run Test
      process.stdout.write(`   - Running [${implName}]... `);
      try {
        const stats = runTestRunner(bundlePath, target.testPattern, {
          implName,
          targetName: target.name,
        });

        entry.correctStr = stats.description;
        entry.speedMs = stats.speed !== "-" ? parseInt(stats.speed, 10) : null;

        // Calculate correctness percentage for comparison
        entry.passed = stats.passed || 0;
        entry.total = stats.total || 0;
        entry.correctVal = entry.total > 0 ? (entry.passed / entry.total) * 100 : 0;

        sumPassed[i] += entry.passed;
        sumTotalTests[i] += entry.total;

        // Mark row as "failed" if any implementation is not 100%
        if (entry.correctVal < 100) {
          rowHasFailure = true;
        }

        console.log(`✅ ${stats.description}`);
      } catch (e) {
        console.log(`❌ Error\n`, e);
        entry.correctStr = "Err";
        entry.correctVal = 0;
        rowHasFailure = true;
      }

      // Add to Accumulators
      totalSize[i] += entry.sizeVal !== Infinity ? entry.sizeVal : 0;
      validCounts[i]++;

      rawData.push(entry);
    }

    // --- JSON: Record Target Data ---
    const targetJson = { name: target.name, results: {} };
    rawData.forEach((d) => {
      targetJson.results[d.implName] = {
        sizeKB: d.sizeVal === Infinity ? null : d.sizeVal,
        correctness: {
          passed: d.passed,
          total: d.total,
          percentage: d.correctVal === -1 ? null : parseFloat(d.correctVal.toFixed(2)),
          description: d.correctStr
        },
        speedMs: d.speedMs,
        error: d.correctStr === "Err"
      };
    });
    jsonReport.targets.push(targetJson);

    // --- Visualization Logic ---
    const validSizes = rawData.map((d) => d.sizeVal).filter((v) => v !== Infinity);
    const validCorrect = rawData.map((d) => d.correctVal).filter((v) => v >= 0);

    const minSize = validSizes.length ? Math.min(...validSizes) : null;
    const maxCorrect = validCorrect.length ? Math.max(...validCorrect) : null;

    const displayRow = { correct: [], size: [] };

    rawData.forEach((d) => {
      let cColor = "";
      const isCWinner = d.correctVal === maxCorrect && d.correctVal > -1;

      if (d.correctVal === 100) {
        cColor = isCWinner ? fmt.green : fmt.green + fmt.dim;
      } else {
        cColor = isCWinner ? fmt.reset : fmt.grey;
      }
      displayRow.correct.push(`${cColor}${d.correctStr}${fmt.reset}`);

      const isSzWinner = d.sizeVal === minSize && d.sizeVal !== Infinity;
      const szColor = isSzWinner ? fmt.reset : fmt.grey;
      displayRow.size.push(`${szColor}${d.sizeStr}${fmt.reset}`);
    });

    const labelColor = (txt) => (rowHasFailure ? color(txt, "grey") : txt);

    table.push([
      labelColor(idx + 1),
      labelColor(target.name),
      ...displayRow.correct,
      ...displayRow.size,
    ]);
  }

  // --- Summary Rows and JSON Population ---
  const totalCorrectness = sumPassed.map(
    (passed, i) =>
      `${((passed / sumTotalTests[i]) * 100).toFixed(2)}% (${passed}/${sumTotalTests[i]})`,
  );
  
  const avgSize = totalSize.map((sum, i) =>
    validCounts[i] ? (sum / validCounts[i]).toFixed(2) : "-",
  );

  // Populate JSON Summary
  impls.forEach((impl, i) => {
    jsonReport.summary[impl] = {
      correctness: {
        passed: sumPassed[i],
        total: sumTotalTests[i],
        percentage: sumTotalTests[i] > 0 ? parseFloat(((sumPassed[i] / sumTotalTests[i]) * 100).toFixed(2)) : 0
      },
      averageSizeKB: validCounts[i] ? parseFloat((totalSize[i] / validCounts[i]).toFixed(2)) : null
    };
  });

  table.push(["-", "Summary", ...totalCorrectness, ...avgSize]);

  console.log(table.toString());

  // --- Output to JSON File ---
  const outputDir = path.resolve(process.cwd(), "output");
  const outputFile = path.join(outputDir, "result.json");

  try {
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    fs.writeFileSync(outputFile, JSON.stringify(jsonReport, null, 2), "utf8");
    console.log(`\n💾 Results successfully saved to: ./output/result.json\n`);
  } catch (err) {
    console.error(`\n❌ Failed to write JSON output: ${err.message}\n`);
  }
}

module.exports = runTests;
