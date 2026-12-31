// RQ4 (Forward compatibility): print the proposal correctness table,
// consistent with figures/rq4-forward-compatibility.tex (Table tab:rq4).
//
// Data source: output/result.json, the per-target Test262 correctness of the
// PROPOSALS preset (ES2026 with the proposals' spec text merged in).
//
//   node src/rq4-table.js [result.json]

const fs = require("fs");
const path = require("path");
const Table = require("cli-table3");
const { num, fmtPass, fmt } = require("./rq-common");

const IMPL_ORDER = ["core-js", "es-shims", "minipoly", "minipoly-opt"];

// Table structure, mirroring tab:rq4: each proposal and the built-ins it adds.
const PROPOSALS = [
  {
    name: "Joint Iteration",
    methods: ["Iterator.zip", "Iterator.zipKeyed"],
  },
  {
    name: "Iterator Chunking",
    methods: ["Iterator.prototype.chunks", "Iterator.prototype.windows"],
  },
  {
    name: "Await Dictionary",
    methods: ["Promise.allKeyed", "Promise.allSettledKeyed"],
  },
];

function loadJSON(p) {
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf-8")) : null;
}

// Correctness for one target/impl -> { passed, total } or null.
function correctness(report, target, impl) {
  const t = report?.targets?.find((x) => x.name === target);
  const c = t?.results?.[impl]?.correctness;
  return c && c.total ? { passed: c.passed || 0, total: c.total } : null;
}

function main() {
  const reportPath = path.resolve(process.argv[2] || path.join(process.cwd(), "output", "result.json"));
  const report = loadJSON(reportPath);
  if (!report) {
    console.error(
      `RQ4: ${path.relative(process.cwd(), reportPath)} not found.\n` +
        "Run the forward-compatibility experiment first (e.g. `docker run --rm minipoly:artifact rq4`).",
    );
    process.exit(1);
  }

  const head = [
    { content: "Proposal", rowSpan: 2, vAlign: "center" },
    { content: "Method", rowSpan: 2, vAlign: "center" },
    { content: "Tests", rowSpan: 2, vAlign: "center" },
    { content: "Correctness (Pass %)", colSpan: IMPL_ORDER.length, hAlign: "center" },
  ];
  const table = new Table({ head, style: { head: ["cyan"], border: ["grey"] } });
  table.push(IMPL_ORDER);

  const totals = Object.fromEntries(IMPL_ORDER.map((i) => [i, { passed: 0, total: 0 }]));
  let totalTests = 0;

  for (const proposal of PROPOSALS) {
    proposal.methods.forEach((method, idx) => {
      const corr = Object.fromEntries(IMPL_ORDER.map((i) => [i, correctness(report, method, i)]));
      // "Tests" = applicable test count for the method (max across impls that ran it).
      const tests = Math.max(0, ...IMPL_ORDER.map((i) => corr[i]?.total || 0));
      totalTests += tests;

      const row = idx === 0
        ? [{ content: proposal.name, rowSpan: proposal.methods.length, vAlign: "center" }]
        : [];
      row.push(method, tests ? num(tests) : "--");
      for (const impl of IMPL_ORDER) {
        const c = corr[impl];
        if (c) { totals[impl].passed += c.passed; totals[impl].total += c.total; }
        const isTool = impl === "minipoly" || impl === "minipoly-opt";
        const cell = c ? fmtPass(c.passed, c.total) : "--";
        row.push(isTool && c ? `${fmt.bold}${cell}${fmt.reset}` : cell);
      }
      table.push(row);
    });
  }

  const totalRow = [{ content: `${fmt.bold}Total${fmt.reset}`, colSpan: 2 }, `${fmt.bold}${num(totalTests)}${fmt.reset}`];
  for (const impl of IMPL_ORDER) {
    const v = totals[impl];
    totalRow.push(v.total ? `${fmt.bold}${fmtPass(v.passed, v.total)}${fmt.reset}` : "--");
  }
  table.push(totalRow);

  console.log("\n" + fmt.bold + "RQ4: Forward compatibility (proposals not yet in an edition)" + fmt.reset);
  console.log(fmt.dim + "Consistent with Table tab:rq4 — Test262 pass rate; -- = not implemented." + fmt.reset);
  console.log(table.toString());
  console.log();
}

main();
