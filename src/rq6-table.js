// RQ6 (Effectiveness of the state-machine lowering): print the per-object
// table, consistent with Table tab:rq6.
//
// Data source: output/result.json of the ES2026 preset run with the extra
// configuration minipoly-nosm (polyfills generated with -gen-poly:no-sm, so the
// built-ins whose steps suspend are rejected and packaged as throwing stubs).
// A built-in requires the lowering when minipoly-nosm passes fewer of its
// Test262 tests than minipoly does.
//
//   node src/rq6-table.js [result.json]

const fs = require("fs");
const path = require("path");
const Table = require("cli-table3");
const { num, fmt } = require("./rq-common");
const { categorize } = require("./build-merged");

const ROW_ORDER = ["Iterator", "Map", "Set", "String", "Array", "Promise", "WeakMap", "WeakSet"];

function correctness(target, impl) {
  const c = target?.results?.[impl]?.correctness;
  return c && c.total ? { passed: c.passed || 0, total: c.total } : null;
}

function main() {
  const reportPath = path.resolve(process.argv[2] || path.join(process.cwd(), "output", "result.json"));
  if (!fs.existsSync(reportPath)) {
    console.error(
      `RQ6: ${path.relative(process.cwd(), reportPath)} not found.\n` +
        "Run the experiment first (e.g. `docker run --rm minipoly:artifact rq6`).",
    );
    process.exit(1);
  }
  const report = JSON.parse(fs.readFileSync(reportPath, "utf-8"));

  const empty = () => ({ n: 0, tests: 0, pass: 0, nosm: 0 });
  const rows = {};
  const requiring = [];
  for (const t of report.targets || []) {
    const mp = correctness(t, "minipoly");
    const ns = correctness(t, "minipoly-nosm");
    if (!mp) continue;
    const obj = categorize(t.name);
    rows[obj] = rows[obj] || { req: empty(), not: empty() };
    const needs = ns != null && ns.passed < mp.passed;
    const cell = needs ? rows[obj].req : rows[obj].not;
    cell.n++;
    cell.tests += mp.total;
    cell.pass += mp.passed;
    cell.nosm += ns ? ns.passed : 0;
    if (needs) requiring.push(t.name);
  }

  const head = [
    { content: "Object", rowSpan: 2, vAlign: "center" },
    { content: "Requiring the lowering", colSpan: 4, hAlign: "center" },
    { content: "Not requiring", colSpan: 3, hAlign: "center" },
  ];
  const table = new Table({ head, style: { head: ["cyan"], border: ["grey"] } });
  table.push(["#", "Tests", "Pass", "Pass (-SM)", "#", "Tests", "Pass"]);
  const total = { req: empty(), not: empty() };
  const cells = (c, withNoSm) =>
    c.n
      ? [num(c.n), num(c.tests), num(c.pass), ...(withNoSm ? [num(c.nosm)] : [])]
      : ["--", "--", "--", ...(withNoSm ? ["--"] : [])];
  const objects = [...ROW_ORDER.filter((o) => rows[o]), ...Object.keys(rows).filter((o) => !ROW_ORDER.includes(o))];
  for (const obj of objects) {
    const r = rows[obj];
    for (const k of ["req", "not"]) for (const f of ["n", "tests", "pass", "nosm"]) total[k][f] += r[k][f];
    table.push([obj, ...cells(r.req, true), ...cells(r.not, false)]);
  }
  table.push([`${fmt.bold}Total${fmt.reset}`, ...cells(total.req, true), ...cells(total.not, false)]);

  console.log("\n" + fmt.bold + "RQ6: Effectiveness of the state-machine lowering (ES2026)" + fmt.reset);
  console.log(
    fmt.dim +
      "Consistent with Table tab:rq6 — Pass: minipoly; Pass (-SM): minipoly-nosm, without the lowering." +
      fmt.reset,
  );
  console.log(table.toString());
  console.log(`\nBuilt-ins requiring the lowering (${requiring.length}): ${requiring.join(", ")}\n`);
}

main();
