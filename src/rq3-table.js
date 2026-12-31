// RQ3 (Performance): terminal rendition of the paper's throughput figure
// (fig:speed-grouped) — throughput vs collection size N in 10 panels, grouped
// by target × operation category:
//   Simple    — per-element ops (constructor-less set/get/has/add/delete/size)
//   Composite — whole-collection ops (constructor, Set algebra)
//   Iterate   — whole-collection traversal (forEach/keys/values/entries/clear;
//               Map/Set only)
// The categories follow the paper's figure-generation script (gen_rq3.py
// GROUPS), which places `clear` in Iterate alongside the iteration protocols.
//
// The terminal cannot draw the figure's log-log line plot, so this prints
// (a) the full target × category × N × implementation matrix — geometric mean
// (ops/sec) over the category's method benchmarks, each hz being the mean of
// 5 trials (src/workload/bench.js) — and (b) a log-scaled bar chart per panel.
//
// Data source: output/speed.json, written by the speed benchmark
// (`node src/index.js speed`, src/speed-test.js).
//
//   node src/rq3-table.js [speed.json]

const fs = require("fs");
const path = require("path");
const Table = require("cli-table3");
const { num, fmtHz, fmt } = require("./rq-common");

const IMPL_ORDER = ["core-js", "es-shims", "minipoly", "minipoly-opt"];
const TARGET_ORDER = ["Map", "WeakMap", "Set", "WeakSet"];
const CATEGORY_ORDER = ["Simple", "Composite", "Iterate"];
const BASELINE = "core-js";
const BAR_WIDTH = 30;

const ITERATE_METHODS = new Set(["forEach", "values", "keys", "entries", "clear"]);
const COMPOSITE_METHODS = new Set([
  "constructor",
  "union",
  "intersection",
  "difference",
  "symmetricDifference",
  "isSubsetOf",
  "isSupersetOf",
  "isDisjointFrom",
]);

// "Map.prototype.get (Hit)" -> Simple; "Set.prototype.union" -> Composite; …
function categoryOf(benchName) {
  const base = String(benchName).replace(/\s*\(.*?\)\s*$/, "");
  const method = base.slice(base.lastIndexOf(".") + 1);
  if (ITERATE_METHODS.has(method)) return "Iterate";
  if (COMPOSITE_METHODS.has(method)) return "Composite";
  return "Simple";
}

function geoMean(values) {
  const v = values.filter((x) => x != null && isFinite(x) && x > 0);
  if (!v.length) return null;
  return Math.exp(v.reduce((a, x) => a + Math.log(x), 0) / v.length);
}

function sizesOf(report, target) {
  return Object.keys(report.targets[target] || {})
    .map(Number)
    .filter((n) => isFinite(n))
    .sort((a, b) => a - b);
}

// Geometric mean (ops/sec) over the category's method benchmarks for one
// (target, N, implementation) — one data point of the figure.
function panelHz(report, target, n, impl, category) {
  const size = report?.targets?.[target]?.[n];
  const methods = size?.methods;
  if (!methods) return null;
  // A mean over only the benchmarks that finished would not be comparable.
  if (size.incomplete?.[impl]?.some((name) => categoryOf(name) === category)) return null;
  const hz = [];
  for (const [name, impls] of Object.entries(methods)) {
    if (categoryOf(name) !== category) continue;
    const v = impls?.[impl]?.hz;
    if (v != null && isFinite(v) && v > 0) hz.push(v);
  }
  return geoMean(hz);
}

// Panels in the figure's order: target × category, skipping combinations with
// no benchmark data (e.g. WeakMap/WeakSet have no Iterate methods).
function collectPanels(report) {
  const targets = [
    ...TARGET_ORDER.filter((t) => report.targets?.[t]),
    ...Object.keys(report.targets || {}).filter((t) => !TARGET_ORDER.includes(t)),
  ];

  const panels = [];
  for (const target of targets) {
    const sizes = sizesOf(report, target);
    for (const category of CATEGORY_ORDER) {
      const data = {};
      let hasData = false;
      for (const n of sizes) {
        data[n] = {};
        for (const impl of IMPL_ORDER) {
          const hz = panelHz(report, target, n, impl, category);
          data[n][impl] = hz;
          if (hz != null) hasData = true;
        }
      }
      if (hasData) panels.push({ target, category, sizes, data });
    }
  }
  return panels;
}

// Implementations that actually produced results, in the paper's column order.
function implsOf(panels) {
  const found = new Set();
  for (const p of panels) {
    for (const n of p.sizes) {
      for (const impl of IMPL_ORDER) if (p.data[n][impl] != null) found.add(impl);
    }
  }
  return IMPL_ORDER.filter((i) => found.has(i));
}

// One cell: "1.43M (0.78×)" — ops/sec plus the ratio to the core-js baseline
// at the same (panel, N); minipoly columns bolded like the other RQ tables.
function cell(hz, base, impl) {
  if (hz == null) return "--";
  const isTool = impl === "minipoly" || impl === "minipoly-opt";
  const hzStr = isTool ? `${fmt.bold}${fmtHz(hz)}${fmt.reset}` : fmtHz(hz);
  if (impl === BASELINE || base == null || base <= 0) return hzStr;
  return `${hzStr} ${fmt.dim}(${(hz / base).toFixed(2)}×)${fmt.reset}`;
}

function printFullTable(panels, impls) {
  const table = new Table({
    head: ["Target", "Category", "N", ...impls],
    style: { head: ["cyan"], border: ["grey"] },
  });

  const panelsByTarget = new Map();
  for (const p of panels) {
    if (!panelsByTarget.has(p.target)) panelsByTarget.set(p.target, []);
    panelsByTarget.get(p.target).push(p);
  }

  const partial = [];
  for (const [target, targetPanels] of panelsByTarget) {
    // +1 per panel for its trailing geo-mean row.
    const targetRows = targetPanels.reduce((s, p) => s + p.sizes.length + 1, 0);
    let firstOfTarget = true;

    for (const p of targetPanels) {
      p.sizes.forEach((n, idx) => {
        const row = [];
        if (firstOfTarget) {
          row.push({ content: target, rowSpan: targetRows, vAlign: "center" });
          firstOfTarget = false;
        }
        if (idx === 0) {
          row.push({ content: p.category, rowSpan: p.sizes.length + 1, vAlign: "center" });
        }
        const base = p.data[n][BASELINE];
        row.push(num(n));
        for (const impl of impls) row.push(cell(p.data[n][impl], base, impl));
        table.push(row);
      });

      // Panel summary: geo mean across N. A run that timed out leaves an
      // implementation without some sizes, so each mean covers only the sizes
      // that implementation finished, and its ratio compares it with the
      // baseline over those same sizes. A mean that misses sizes is starred.
      table.push([
        `${fmt.dim}geo mean${fmt.reset}`,
        ...impls.map((impl) => {
          const done = p.sizes.filter((n) => p.data[n][impl] != null);
          const hz = geoMean(done.map((n) => p.data[n][impl]));
          const base = geoMean(done.map((n) => p.data[n][BASELINE]));
          const text = cell(hz, base, impl);
          if (hz == null || done.length === p.sizes.length) return text;
          partial.push(`${p.target} ${p.category} ${impl}: N = ${done.map(num).join(", ")}`);
          return `${text}*`;
        }),
      ]);
    }
  }

  console.log(table.toString());
  if (partial.length) {
    console.log(
      `${fmt.dim}* geo mean over the sizes that finished (the others timed out), with the ratio to ` +
        `${BASELINE} over the same sizes:${fmt.reset}`,
    );
    for (const line of partial) console.log(`${fmt.dim}  ${line}${fmt.reset}`);
  }
}

// Terminal substitute for the figure's log-log line plots: one block per
// panel, one bar group per N. Bar length is log-scaled (throughput spans
// orders of magnitude); the fastest implementation per N is highlighted.
function printCharts(panels, impls) {
  for (const p of panels) {
    const all = p.sizes.flatMap((n) => impls.map((i) => p.data[n][i])).filter((hz) => hz > 0);
    if (!all.length) continue;

    const logMin = Math.log10(Math.min(...all));
    const span = Math.max(Math.log10(Math.max(...all)) - logMin, 1e-9);

    console.log(`\n${fmt.bold}${p.target} — ${p.category}${fmt.reset} ${fmt.dim}(ops/sec by collection size N; bar length log-scaled)${fmt.reset}`);
    for (const n of p.sizes) {
      const best = Math.max(...impls.map((i) => p.data[n][i] || 0));
      impls.forEach((impl, idx) => {
        const label = (idx === 0 ? `N=${num(n)}` : "").padEnd(10);
        const name = impl.padEnd(13);
        const hz = p.data[n][impl];
        if (hz == null || hz <= 0) {
          console.log(`  ${label}${name}│ ${fmt.dim}--${fmt.reset}`);
          return;
        }
        const len = Math.max(1, Math.round(((Math.log10(hz) - logMin) / span) * BAR_WIDTH));
        const color = hz === best ? fmt.green : fmt.grey;
        console.log(`  ${label}${name}│ ${color}${"█".repeat(len)}${fmt.reset} ${fmtHz(hz)}`);
      });
    }
  }
}

function printRq3Report(report) {
  const panels = collectPanels(report);
  const impls = implsOf(panels);
  if (!panels.length || !impls.length) {
    console.log("RQ3: no speed results to report.");
    return;
  }

  console.log("\n" + fmt.bold + "RQ3: Performance — throughput (ops/sec) by target, operation category, and collection size N" + fmt.reset);
  console.log(
    fmt.dim +
      "Terminal rendition of fig:speed-grouped. Each value is the geometric mean over the category's\n" +
      `method benchmarks (hz = mean of 5 trials); (n.nn×) = relative to ${BASELINE}.` +
      fmt.reset,
  );
  printFullTable(panels, impls);
  printCharts(panels, impls);
  console.log();
}

module.exports = { printRq3Report, collectPanels };

if (require.main === module) {
  const speedPath = path.resolve(process.argv[2] || path.join(process.cwd(), "output", "speed.json"));
  if (!fs.existsSync(speedPath)) {
    console.error(
      `RQ3: ${path.relative(process.cwd(), speedPath)} not found.\n` +
        "Run the speed benchmark first (e.g. `docker run --rm minipoly:artifact rq3`).",
    );
    process.exit(1);
  }
  printRq3Report(JSON.parse(fs.readFileSync(speedPath, "utf-8")));
}
