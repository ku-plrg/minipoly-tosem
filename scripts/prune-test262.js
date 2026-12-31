#!/usr/bin/env node
// Prune a full test262 checkout down to only what the benchmark actually runs:
// the `harness/` directory plus the `test/built-ins/...` directories referenced
// by `testPattern` in the config target files. This shrinks test262 from
// ~224 MB to a few tens of MB so the artifact image stays small and offline.
//
// Usage: node scripts/prune-test262.js <src-test262> <config-dir> <dest-test262>
const fs = require("fs");
const path = require("path");
const { loadTargets } = require("../src/target-loader");

const [, , SRC, CONFIG_DIR, DEST] = process.argv;
if (!SRC || !CONFIG_DIR || !DEST) {
  console.error("usage: prune-test262.js <src-test262> <config-dir> <dest-test262>");
  process.exit(1);
}

// collect testPattern dirs from every target yaml under <config>/targets
// (recursively: test262 + speed-benchmark, every spec version).
const dirs = new Set();
for (const e of loadTargets(path.join(CONFIG_DIR, "targets"))) {
  if (e && typeof e.testPattern === "string") {
    dirs.add(path.dirname(e.testPattern)); // e.g. test/built-ins/Array/from
  }
}

function copyDir(rel) {
  const from = path.join(SRC, rel);
  const to = path.join(DEST, rel);
  if (!fs.existsSync(from)) {
    console.warn(`  skip (missing): ${rel}`);
    return;
  }
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.cpSync(from, to, { recursive: true });
}

console.log(`Pruning test262: ${dirs.size} test dirs + harness/`);
copyDir("harness");
for (const d of [...dirs].sort()) copyDir(d);

// test262-harness' findTest262Root() requires the root to contain ALL of
// README.md, package.json, test/, harness/ — keep the two marker files too.
for (const f of ["README.md", "package.json"]) {
  const from = path.join(SRC, f);
  if (fs.existsSync(from)) fs.copyFileSync(from, path.join(DEST, f));
  else console.warn(`  skip (missing): ${f}`);
}
console.log(`Done -> ${DEST}`);
