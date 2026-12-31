// RQ2 (Automation): print the per-object implementation-size (LoC) table,
// consistent with figures/rq2-loc-table.tex (Table tab:rq2-loc).
//
// Source of per-object LoC: build-merged.js, which webpack-bundles every
// method of an object per implementation and counts code lines, classifying
// minipoly output into Auto (spec-extracted) vs Man (hand-written manual/
// internal AOs). Rules LoC are counted from the DSL rewrite-rule YAML files.
//
//   node src/rq2-table.js
// Reads output/merged-loc.json if present; otherwise runs the merged build.

const fs = require("fs");
const path = require("path");
const Table = require("cli-table3");
const yaml = require("js-yaml");
const { num, fmt } = require("./rq-common");
const { computeMergedLoC, categorize } = require("./build-merged");
const { loadTargets } = require("./target-loader");

const PROJECT_ROOT = process.cwd();
const TARGETS_PATH = process.env.TARGETS_PATH
  ? path.resolve(process.env.TARGETS_PATH)
  : path.join(PROJECT_ROOT, "config/targets/test262/es2026");
// Paper row order: collections grouped (Set+WeakSet, Map+WeakMap).
const ROW_ORDER = ["Array", "String", "Iterator", "Set", "WeakSet", "Map", "WeakMap", "Promise"];
const OPT_OBJECTS = new Set(["Set", "WeakSet", "Map", "WeakMap"]); // rest: opt == base
const RULES_DIR = path.resolve(
  // toolchain root: two levels up from ESMETA_CMD (Docker), else esmeta-minipoly
  process.env.ESMETA_CMD
    ? path.dirname(path.dirname(path.resolve(process.env.ESMETA_CMD)))
    : path.join(PROJECT_ROOT, "esmeta-minipoly"),
  "src/main/resources/polyfill/rules",
);

function countMethodsPerObject() {
  const targets = loadTargets(TARGETS_PATH);
  const counts = {};
  for (const t of targets) counts[categorize(t.name)] = (counts[categorize(t.name)] || 0) + 1;
  return counts;
}

// Count non-empty, non-comment YAML lines, split into Set vs Map rule families.
function countRules() {
  // setdata rules optimize (Weak)Set, mapdata rules (Weak)Map; the others
  // rewrite general spec patterns and serve both
  const out = { Set: { loc: 0, n: 0 }, Map: { loc: 0, n: 0 }, Shared: { loc: 0, n: 0 } };
  if (!fs.existsSync(RULES_DIR)) return out;
  for (const f of fs.readdirSync(RULES_DIR).filter((f) => f.endsWith(".yaml"))) {
    const loc = fs
      .readFileSync(path.join(RULES_DIR, f), "utf-8")
      .split("\n")
      .filter((l) => l.trim() && !l.trim().startsWith("#")).length;
    const fam = /mapdata/.test(f) ? "Map" : /setdata/.test(f) ? "Set" : "Shared";
    out[fam].loc += loc;
    out[fam].n++;
  }
  return out;
}

async function loadMergedLoC() {
  const p = path.join(PROJECT_ROOT, "output", "merged-loc.json");
  if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, "utf-8"));
  console.log("output/merged-loc.json not found — running merged build (webpack)...\n");
  return computeMergedLoC({ quiet: true });
}

async function main() {
  const merged = await loadMergedLoC();
  const methods = countMethodsPerObject();
  const rules = countRules();

  const head = [
    { content: "Object", rowSpan: 2, vAlign: "center" },
    { content: "#", rowSpan: 2, vAlign: "center" },
    { content: "Baseline (all manual)", colSpan: 2, hAlign: "center" },
    { content: "minipoly", colSpan: 2, hAlign: "center" },
    { content: "minipoly-opt", colSpan: 3, hAlign: "center" },
  ];
  const table = new Table({ head, style: { head: ["cyan"], border: ["grey"] } });
  table.push(["core-js", "es-shims", "Auto", "Man.", "Auto", "Man.", "Rules"]);

  const tot = {
    methods: 0,
    corejs: 0,
    esshims: 0,
    mpAuto: 0,
    mpMan: 0,
    optAuto: 0,
    optMan: 0,
  };

  for (const obj of ROW_ORDER) {
    const m = merged[obj] || {};
    const cj = m["core-js"];
    const es = m["es-shims"];
    const mp = m["minipoly"];
    const opt = m["minipoly-opt"];
    const isOpt = OPT_OBJECTS.has(obj);

    tot.methods += methods[obj] || 0;
    if (cj) tot.corejs += cj.loc;
    if (es) tot.esshims += es.loc;
    if (mp) {
      tot.mpAuto += mp.autoLoc;
      tot.mpMan += mp.manualLoc;
    }
    if (opt) {
      tot.optAuto += opt.autoLoc;
      tot.optMan += opt.manualLoc;
    }

    const rule =
      obj === "Set"
        ? `${num(rules.Set.loc)} (${rules.Set.n})`
        : obj === "Map"
          ? `${num(rules.Map.loc)} (${rules.Map.n})`
          : "";

    table.push([
      obj,
      methods[obj] || "-",
      cj ? num(cj.loc) : "--",
      es ? num(es.loc) : "--",
      mp ? num(mp.autoLoc) : "--",
      mp ? num(mp.manualLoc) : "--",
      isOpt && opt ? num(opt.autoLoc) : "",
      isOpt && opt ? num(opt.manualLoc) : "",
      rule,
    ]);
  }

  const rulesTotal = rules.Set.loc + rules.Map.loc + rules.Shared.loc;
  const rulesN = rules.Set.n + rules.Map.n + rules.Shared.n;
  const B = (s) => `${fmt.bold}${s}${fmt.reset}`;
  table.push([
    B("Total"),
    B(tot.methods),
    B(num(tot.corejs)),
    B(num(tot.esshims)),
    B(num(tot.mpAuto)),
    B(num(tot.mpMan)),
    B(num(tot.optAuto)),
    B(num(tot.optMan)),
    B(`${num(rulesTotal)} (${rulesN})`),
  ]);

  console.log("\n" + fmt.bold + "RQ2: Automation — implementation size (LoC) per object" + fmt.reset);
  console.log(fmt.dim + "Consistent with Table tab:rq2-loc. Auto = spec-extracted, Man = hand-written AOs." + fmt.reset);
  console.log(table.toString());
  console.log(`  Rules total includes ${rules.Shared.n} general rules (${num(rules.Shared.loc)} LoC)`);

  // Headline automation metrics (paper prose).
  const totalMinipoly = tot.mpAuto + tot.mpMan;
  const ratio = ((tot.mpAuto / totalMinipoly) * 100).toFixed(1);
  const redCore = (tot.corejs / tot.mpMan).toFixed(1);
  const redEs = (tot.esshims / tot.mpMan).toFixed(1);
  console.log(
    `\n  Automation ratio: ${fmt.bold}${ratio}%${fmt.reset} ` +
      `(${num(tot.mpAuto)} auto / ${num(totalMinipoly)} total LoC)`,
  );
  console.log(
    `  Manual burden ${num(tot.mpMan)} LoC vs baselines ` +
      `core-js ${num(tot.corejs)} (${redCore}×) / es-shims ${num(tot.esshims)} (${redEs}×)\n`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});