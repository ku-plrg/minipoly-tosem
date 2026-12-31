// RQ1 (Correctness): print the per-category Test262 pass-rate + time table,
// consistent with figures/rq1-correctness-table.tex (Table tab:rq1).
//
// Reads output/result.json (produced by src/test.js) and aggregates the
// per-target rows into per-object categories.
//
//   node src/rq1-table.js [path/to/result.json]

const fs = require("fs");
const path = require("path");
const Table = require("cli-table3");
const { objectOf, num, fmtPass, fmtTime, fmt } = require("./rq-common");

// Paper column order (figures/rq1-correctness-table.tex).
const CATEGORY_ORDER = ["Array", "String", "Iterator", "Set", "Map", "WeakMap", "WeakSet", "Promise"];
const IMPL_ORDER = ["native", "core-js", "es-shims", "minipoly", "minipoly-opt"];
const IMPL_LABEL = {
  native: "Native",
  "core-js": "core-js",
  "es-shims": "es-shims",
  minipoly: "minipoly",
  "minipoly-opt": "minipoly-opt",
};

function loadReport(p) {
  if (!fs.existsSync(p)) {
    console.error(
      `RQ1: ${path.relative(process.cwd(), p)} not found.\n` +
        "Run the correctness experiment first (e.g. `docker run --rm minipoly:artifact rq1`).",
    );
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(p, "utf-8"));
}

function aggregate(report) {
  // cats[category][impl] = { passed, total, timeMs, builtins }
  const cats = {};
  for (const target of report.targets) {
    const cat = objectOf(target.name);
    cats[cat] ??= { _builtins: 0 };
    cats[cat]._builtins++;
    for (const impl of IMPL_ORDER) {
      const r = target.results[impl];
      cats[cat][impl] ??= { passed: 0, total: 0, timeMs: 0 };
      if (!r) continue;
      const c = r.correctness || {};
      if (c.total) {
        cats[cat][impl].passed += c.passed || 0;
        cats[cat][impl].total += c.total || 0;
        if (r.speedMs != null) cats[cat][impl].timeMs += r.speedMs;
      }
    }
  }
  return cats;
}

function main() {
  const reportPath = path.resolve(process.argv[2] || path.join(process.cwd(), "output", "result.json"));
  const report = loadReport(reportPath);
  const cats = aggregate(report);

  const head = [
    { content: "Category", rowSpan: 2, vAlign: "center" },
    { content: "# Built-ins", rowSpan: 2, vAlign: "center" },
    { content: "Tests", rowSpan: 2, vAlign: "center" },
    ...IMPL_ORDER.map((i) => ({ content: IMPL_LABEL[i], colSpan: 2, hAlign: "center" })),
  ];
  const table = new Table({ head, style: { head: ["cyan"], border: ["grey"] } });
  table.push(IMPL_ORDER.flatMap(() => ["Pass (%)", "Time"]));

  // Running totals per impl.
  const totals = Object.fromEntries(IMPL_ORDER.map((i) => [i, { passed: 0, total: 0, timeMs: 0 }]));
  let totalBuiltins = 0;

  const present = CATEGORY_ORDER.filter((c) => cats[c]);
  for (const cat of present) {
    const c = cats[cat];
    // "Tests" column uses the native baseline total (every test is applicable).
    const tests = c.native?.total || Math.max(...IMPL_ORDER.map((i) => c[i]?.total || 0));
    totalBuiltins += c._builtins;
    const row = [cat, c._builtins, num(tests)];
    for (const impl of IMPL_ORDER) {
      const v = c[impl] || { passed: 0, total: 0, timeMs: 0 };
      totals[impl].passed += v.passed;
      totals[impl].total += v.total;
      totals[impl].timeMs += v.timeMs;
      const isTool = impl === "minipoly" || impl === "minipoly-opt";
      const cell = v.total ? fmtPass(v.passed, v.total) : "--";
      row.push(isTool && v.total ? `${fmt.bold}${cell}${fmt.reset}` : cell, v.total ? fmtTime(v.timeMs) : "--");
    }
    table.push(row);
  }

  // Total row.
  const totalTests = totals.native.total || Math.max(...IMPL_ORDER.map((i) => totals[i].total));
  const totalRow = [`${fmt.bold}Total${fmt.reset}`, `${fmt.bold}${totalBuiltins}${fmt.reset}`, `${fmt.bold}${num(totalTests)}${fmt.reset}`];
  for (const impl of IMPL_ORDER) {
    const v = totals[impl];
    totalRow.push(
      v.total ? `${fmt.bold}${fmtPass(v.passed, v.total)}${fmt.reset}` : "--",
      v.total ? `${fmt.bold}${fmtTime(v.timeMs)}${fmt.reset}` : "--",
    );
  }
  table.push(totalRow);

  console.log("\n" + fmt.bold + "RQ1: Correctness (Test262 pass rate per category)" + fmt.reset);
  console.log(fmt.dim + "Consistent with Table tab:rq1 — Pass (%) and wall-clock Time per object." + fmt.reset);
  console.log(table.toString() + "\n");
}

main();
