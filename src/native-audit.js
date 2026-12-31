// Which targeted built-ins each implementation left native, in the bundles of
// RQ1 and RQ4 (see install-set.js). A built-in still native after its bundle
// ran is one the implementation reused instead of providing; with the same
// deletions for all, the comparison is fair only if each runs its own code.
//
// For each implementation and each object, the bundle of one of its targets
// is loaded in a fresh process, after the natives of all its targets (and
// their aliases) and the `next` of the engine's iterators are recorded.
//
//   node src/native-audit.js            (after the bundles are built)

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const config = require("./config");
const { getBundleFilePath } = require("./util");
const { objectOf } = require("./rq-common");
const { splitPath, installSet } = require("./install-set");

// the engine's iterators, each checked with the object that creates it
const ITERATORS = {
  Array: ["%ArrayIteratorPrototype%.next", "[][Symbol.iterator]()"],
  String: ["%StringIteratorPrototype%.next", '""[Symbol.iterator]()'],
  Map: ["%MapIteratorPrototype%.next", "new Map().entries()"],
  Set: ["%SetIteratorPrototype%.next", "new Set().values()"],
};

function probe(entries, iterators, bundle) {
  return `
var __E = ${JSON.stringify(entries)};
function __lookup(e) {
  try {
    var o = e[1].split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, globalThis);
    if (o == null) return undefined;
    var d = Object.getOwnPropertyDescriptor(o, e[3] ? Symbol[e[2]] : e[2]);
    return d && (d.get || d.value);
  } catch (err) { return undefined; }
}
var __I = [${iterators.map(([n, make]) => `[${JSON.stringify(n)}, function () { return ${make}; }]`).join(", ")}];
function __next(make) { try { return Object.getPrototypeOf(make()).next; } catch (err) { return undefined; } }
var __before = __E.map(__lookup), __beforeNext = __I.map(function (i) { return __next(i[1]); });
require(${JSON.stringify(bundle)});
var __left = __E.filter(function (e, i) { return __before[i] !== undefined && __lookup(e) === __before[i]; }).map(function (e) { return e[0]; });
__I.forEach(function (it, i) { if (__beforeNext[i] !== undefined && __next(it[1]) === __beforeNext[i]) __left.push(it[0]); });
var __missing = __E.filter(function (e, i) { return __before[i] !== undefined && __lookup(e) === undefined; }).map(function (e) { return e[0]; });
process.stdout.write(JSON.stringify({ native: __left, missing: __missing }));
`;
}

function auditBundles(targets = config.allTargets) {
  const audit = {};
  for (const impl of config.implementations) {
    const left = new Set(), missing = new Set();
    let failed = false;
    const objects = new Map();
    for (const t of targets) {
      if (!t.sources[impl]) continue;
      // any target of the object will do, except the one whose bundle also
      // deletes the iterator prototype's [Symbol.iterator]
      if (/__IP\[Symbol\.iterator\]/.test(t.deleteStmt || "")) continue;
      if (!objects.has(objectOf(t.name))) objects.set(objectOf(t.name), t);
    }
    for (const target of objects.values()) {
      const bundle = getBundleFilePath(target.name, impl);
      if (!fs.existsSync(bundle)) continue; // not built (e.g., a filtered run)
      const set = installSet(target, targets, impl);
      const names = set.members.flatMap(n => [n, ...(set.aliases.get(n) || [])]);
      const entries = names.map(n => { const { base, key, symbol } = splitPath(n); return [n, base, key, symbol]; });
      const iterators = ITERATORS[objectOf(target.name)] ? [ITERATORS[objectOf(target.name)]] : [];
      const r = spawnSync(process.execPath, ["-e", probe(entries, iterators, bundle)], { encoding: "utf-8", cwd: config.PROJECT_ROOT });
      try {
        const res = JSON.parse(r.stdout);
        res.native.forEach(n => left.add(n));
        res.missing.forEach(n => missing.add(n));
      } catch (e) { failed = true; }
    }
    audit[impl] = failed ? null : { native: [...left].sort(), missing: [...missing].sort() };
  }
  return audit;
}

function printAudit(audit) {
  console.log("Built-ins left native after installing each implementation, per object");
  console.log("(same deletions for all; spec aliases stay native and are checked too). A native left is");
  console.log("code the implementation reused; a built-in not provided is one it could not install.");
  for (const [impl, res] of Object.entries(audit)) {
    if (res === null) { console.log(`  ${impl}: audit failed`); continue; }
    console.log(`  ${impl}: left native: ${res.native.length === 0 ? "none" : res.native.join(", ")}`);
    if (res.missing.length > 0) console.log(`  ${" ".repeat(impl.length)}  not provided: ${res.missing.join(", ")}`);
  }
}

if (require.main === module) {
  const audit = auditBundles();
  const out = path.join(config.PROJECT_ROOT, "output", "native_audit.json");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(audit, null, 2));
  printAudit(audit);
}

module.exports = { auditBundles, printAudit };
