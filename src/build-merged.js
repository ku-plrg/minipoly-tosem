/**
 * Build per-category merged bundles.
 * Combines all methods in a category into one entry file, then webpack bundles it.
 * This deduplicates shared infrastructure across methods.
 */
const fs = require("fs");
const path = require("path");
const webpack = require("webpack");
const { loadTargets } = require("./target-loader");

const PROJECT_ROOT = process.cwd();
const BUNDLE_DIR = path.resolve(PROJECT_ROOT, "bundled");
const TARGETS_PATH = process.env.TARGETS_PATH
  ? path.resolve(process.env.TARGETS_PATH)
  : path.join(PROJECT_ROOT, "config/targets/test262/es2026");
const targets = loadTargets(TARGETS_PATH);

function categorize(name) {
  if (name.startsWith("Array")) return "Array";
  if (name.startsWith("String")) return "String";
  if (name.startsWith("WeakMap")) return "WeakMap";
  if (name.startsWith("WeakSet")) return "WeakSet";
  if (name.startsWith("Set")) return "Set";
  if (name.startsWith("Map")) return "Map";
  if (name.startsWith("Iterator")) return "Iterator";
  return "Promise";
}

// Count source lines that contain code, i.e. non-blank lines once comments are
// removed. Uses a stateful scanner that tracks block-comment state across lines
// and skips string literals, so multi-line /* ... */ blocks (e.g. license
// headers) and `//` line comments are handled correctly. This reproduces the
// original (pre-reimplementation) line metric: it counts exactly the same LoC
// the submitted paper reports for the external baselines.
function countCodeLines(src) {
  const lines = src.split("\n");
  let inBlock = false;
  let count = 0;
  for (const line of lines) {
    let out = "";
    let i = 0;
    while (i < line.length) {
      if (inBlock) {
        const end = line.indexOf("*/", i);
        if (end === -1) { i = line.length; } else { inBlock = false; i = end + 2; }
        continue;
      }
      const ch = line[i];
      const nx = line[i + 1];
      if (ch === '"' || ch === "'" || ch === "`") {
        // Copy the string literal verbatim so `//` or `/*` inside it are ignored.
        out += ch;
        i++;
        while (i < line.length) {
          if (line[i] === "\\") { out += line[i] + (line[i + 1] || ""); i += 2; continue; }
          const c = line[i];
          out += c;
          i++;
          if (c === ch) break;
        }
        continue;
      }
      if (ch === "/" && nx === "/") { i = line.length; continue; } // line comment
      if (ch === "/" && nx === "*") { inBlock = true; i += 2; continue; } // block comment open
      out += ch;
      i++;
    }
    if (out.trim().length > 0) count++;
  }
  return count;
}

function resolveImport(importPath) {
  if (importPath.startsWith(".") || importPath.startsWith("./") || importPath.startsWith("../")) {
    return `require('${path.resolve(PROJECT_ROOT, importPath).replace(/\\/g, "/")}');`;
  }
  if (importPath.endsWith(";")) {
    return importPath; // code block
  }
  return `require('${importPath}');`;
}

const IMPLS = ["core-js", "es-shims", "minipoly", "minipoly-opt"];
const CATS = ["Array", "String", "Iterator", "Set", "Map", "WeakMap", "WeakSet", "Promise"];

// Group targets by category
const grouped = {};
for (const cat of CATS) grouped[cat] = [];
for (const t of targets) {
  grouped[categorize(t.name)].push(t);
}

async function buildMerged(cat, impl) {
  const entries = grouped[cat];
  const lines = [];

  for (const t of entries) {
    const src = t.sources[impl];
    if (!src) continue;
    lines.push(`// ${t.name}`);
    lines.push(t.deleteStmt);
    lines.push(resolveImport(src));
    lines.push("");
  }

  if (lines.length === 0) return null;

  const entryFile = path.resolve("/tmp", `_temp_merged_${cat}_${impl}.js`);
  const outFile = `MERGED-${cat}-${impl}.bundle.js`;

  fs.writeFileSync(entryFile, lines.join("\n"));

  const config = {
    mode: "development",
    target: "node",
    entry: entryFile,
    cache: false,
    output: {
      path: BUNDLE_DIR,
      filename: outFile,
      pathinfo: false,
    },
    resolve: {
      modules: [path.resolve(PROJECT_ROOT, "node_modules"), "node_modules"],
    },
    optimization: {
      moduleIds: 'deterministic',
      chunkIds: 'deterministic',
    },
    stats: "errors-only",
    devtool: false,
  };

  try {
    const stats = await new Promise((resolve, reject) => {
      webpack(config, (err, stats) => {
        if (err) return reject(err);
        if (stats.hasErrors()) return reject(new Error(stats.toString()));
        resolve(stats);
      });
    });
    // Count only actual code lines from module sources (no webpack runtime)
    const modules = stats.toJson({ modules: true, source: true }).modules || [];
    let totalLoc = 0, autoLoc = 0, manualLoc = 0;

    for (const m of modules) {
      const id = m.identifier || "";
      const src = m.source || "";
      if (!src) continue;

      // Skip webpack internal / temp entry modules
      if (id.includes("_temp_merged_")) continue;
      const codeLoc = countCodeLines(src);
      totalLoc += codeLoc;

      // Classify auto/manual for minipoly
      if ((impl === "minipoly" || impl === "minipoly-opt") && id.includes("polyfill/minipoly")) {
        if (id.includes("/manual/") || id.includes("/internal/")) {
          manualLoc += codeLoc;
        } else {
          autoLoc += codeLoc;
        }
      }
    }

    return { loc: totalLoc, autoLoc, manualLoc };
  } finally {
    if (fs.existsSync(entryFile)) fs.unlinkSync(entryFile);
  }
}

// Build every (category, impl) merged bundle and return per-object LoC.
// Shape: { [cat]: { [impl]: { loc, autoLoc, manualLoc } | null } }, with null
// for impls a category does not provide (e.g. es-shims for WeakMap/WeakSet).
// Also persists output/merged-loc.json for downstream reporters (src/rq2-table.js).
async function computeMergedLoC({ quiet = false } = {}) {
  const data = {};
  for (const cat of CATS) {
    data[cat] = {};
    if (!quiet) process.stdout.write(`${cat}:`);
    for (const impl of IMPLS) {
      const hasAny = grouped[cat].some((t) => t.sources[impl]);
      if (!hasAny) {
        data[cat][impl] = null;
        if (!quiet) process.stdout.write(` ${impl}=N/A`);
        continue;
      }
      try {
        const result = await buildMerged(cat, impl);
        data[cat][impl] = result;
        if (!quiet) {
          process.stdout.write(
            result.autoLoc > 0 || result.manualLoc > 0
              ? ` ${impl}=${result.loc}(auto:${result.autoLoc},manual:${result.manualLoc})`
              : ` ${impl}=${result.loc}`,
          );
        }
      } catch (e) {
        data[cat][impl] = null;
        if (!quiet) process.stdout.write(` ${impl}=ERR`);
      }
    }
    if (!quiet) console.log();
  }

  const outDir = path.resolve(PROJECT_ROOT, "output");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "merged-loc.json"), JSON.stringify(data, null, 2));
  return data;
}

module.exports = { computeMergedLoC, CATS, IMPLS, categorize };

if (require.main === module) {
  (async () => {
    console.log("Building merged per-category bundles...\n");
    await computeMergedLoC();
    console.log("\nSaved output/merged-loc.json\nDone!");
  })();
}
