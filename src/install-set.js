// What a polyfill replaces in an experiment, shared by RQ1-RQ5.
//
// RQ1-RQ4 replace one built-in at a time: a bundle deletes the native target
// and installs the implementation's polyfill for it, and the other built-ins
// stay native. RQ5 replaces every target at once. Every implementation gets
// the same deletions; spec aliases of a target stay native (see
// DELETE_ALIASES).
//
// WHOLE_OBJECT replaces all targets of the object of a target instead, as a
// user installing a polyfill library for, say, Array would. It is off: with
// the natives of the whole object gone, polyfills lose the native helpers they
// rely on (e.g., Array.isArray, which alone sees through a Proxy without
// observable reads), and tests of one built-in then fail for the others.
const WHOLE_OBJECT = false;

const fs = require("fs");
const path = require("path");
const { objectOf } = require("./rq-common");

const PROJECT_ROOT = path.resolve(__dirname, "..");

// ── Spec aliases ───────────────────────────────────────────────────────────
// A built-in and its aliases are one function in the specification, e.g.
// Array.prototype[%Symbol.iterator%] is %Array.prototype.values%. The aliases
// on the object of a targeted built-in are read from ESMeta's model of the
// intrinsics, the table its polyfill packager installs them from.
const TOOLCHAIN_DIR = process.env.ESMETA_CMD
  ? path.dirname(path.dirname(path.resolve(process.env.ESMETA_CMD)))
  : path.join(PROJECT_ROOT, "esmeta-minipoly");
const INTRINSICS_PATH = path.join(TOOLCHAIN_DIR, "src", "main", "resources", "manuals", "intrinsics");

// "Array.prototype.values" -> { base: "Array.prototype", key: "values" }
// "Array.prototype[Symbol.iterator]" -> { ..., key: "iterator", symbol: true }
function splitPath(name) {
  const sym = name.match(/^(.*)\[Symbol\.(\w+)\]$/);
  if (sym) return { base: sym[1], key: sym[2], symbol: true };
  const i = name.lastIndexOf(".");
  if (i < 0) return { base: "globalThis", key: name, symbol: false };
  return { base: name.slice(0, i), key: name.slice(i + 1), symbol: false };
}

function propRef(name) {
  const { base, key, symbol } = splitPath(name);
  return symbol ? `${base}[Symbol.${key}]` : `${base}[${JSON.stringify(key)}]`;
}

// target name -> names of its aliases on the same object
const aliasCache = new Map();
function loadAliases(targetList) {
  const cacheKey = targetList.map(t => t.name).join(",");
  if (aliasCache.has(cacheKey)) return aliasCache.get(cacheKey);
  const aliases = new Map();
  aliasCache.set(cacheKey, aliases);
  if (!fs.existsSync(INTRINSICS_PATH)) {
    console.warn(`⚠️  ${INTRINSICS_PATH} not found; spec aliases are not deleted`);
    return aliases;
  }
  const names = new Set(targetList.map(t => t.name));
  const norm = s => s.replace(/\[%Symbol\.(\w+)%\]/g, "[Symbol.$1]").replace(/%Symbol\.(\w+)%/g, "Symbol.$1");
  const text = fs.readFileSync(INTRINSICS_PATH, "utf-8");
  const block = /^([\w.%\[\]]+) = \w+ \[[\s\S]*?\] \{([\s\S]*?)^\}/gm;
  let m;
  while ((m = block.exec(text))) {
    const owner = m[1];
    for (const line of m[2].split("\n")) {
      const prop = line.match(/^\s*([\w%.]+):\s*\[[TF]{3}\]\s*#INTRINSICS\.([^;]+);/);
      if (!prop) continue;
      const key = norm(prop[1]);
      const alias = key.startsWith("Symbol.") ? `${owner}[${key}]` : `${owner}.${key}`;
      const target = norm(prop[2]);
      if (alias === target || !names.has(target) || key === "constructor") continue;
      if (splitPath(alias).base !== splitPath(target).base) continue;
      if (!aliases.has(target)) aliases.set(target, []);
      aliases.get(target).push(alias);
    }
  }
  return aliases;
}

// ── Deletions ──────────────────────────────────────────────────────────────
// Only the targets are deleted; their spec aliases (e.g.,
// Array.prototype[Symbol.iterator] for Array.prototype.values) stay native, as
// in an engine that has them but lacks the target (Chrome 38-65 had
// [Symbol.iterator] on arrays but no `values`). An implementation may install
// its own alias with the target (MiniPoly does, as the specification makes
// them one function) or reuse the native one; the native audit reports which.
const DELETE_ALIASES = false;

// %IteratorPrototype%[Symbol.iterator] (ES2015) is deleted only to test that
// built-in itself: generators and every other native iterator inherit it, and
// core-js, finding it missing, builds a separate IteratorPrototype instead of
// restoring it, so `for (x of gen())` throws everywhere else.
const ITERATOR_PROTO_ITERATOR = "delete __IP[Symbol.iterator];";

function deletionsOf(target, aliases, keepIteratorProtoIterator) {
  let stmt = (target.deleteStmt || "").trim();
  if (keepIteratorProtoIterator) stmt = stmt.replace(ITERATOR_PROTO_ITERATOR, "").trim();
  const aliasDeletes = DELETE_ALIASES ? (aliases.get(target.name) || []).map(a => `delete ${propRef(a)};`) : [];
  return [stmt, ...aliasDeletes].filter(Boolean).join(" ");
}

function requiresOf(target, implName) {
  const requires = (target.requires || {})[implName];
  return requires ? [].concat(requires) : [];
}

const isConstructor = t => !t.name.includes(".") && !t.name.includes("[");

// The targets a bundle for `target` replaces, for `implName`: `target` alone,
// or with WHOLE_OBJECT every target of its object. With `target` null, every
// target: one environment for all objects at once (RQ5).
function groupOf(target, allTargets, implName) {
  if (target && !WHOLE_OBJECT) return target.sources[implName] ? [target] : [];
  const object = target && objectOf(target.name);
  return allTargets.filter(t => t.sources[implName] && (!target || objectOf(t.name) === object));
}

// What a bundle (or prelude) for `target` deletes and installs:
//   { deletes: [statement], requires: [module], sources: [module] }
// Constructors are installed before methods: once the natives are deleted, a
// method module that needs, say, Map would read the missing global at load.
function installSet(target, allTargets, implName, options = {}) {
  const aliases = loadAliases(allTargets);
  const group = groupOf(target, allTargets, implName);
  const deletes = [], requires = [], sources = [];
  const seen = new Map([[deletes, new Set()], [requires, new Set()], [sources, new Set()]]);
  const add = (list, item) => {
    if (item && !seen.get(list).has(item)) { seen.get(list).add(item); list.push(item); }
  };
  for (const t of group) {
    // RQ5 keeps the iterator prototype's [Symbol.iterator]; RQ1 deletes it only
    // in the bundle of its own target
    const keep = options.keepIteratorProtoIterator || t !== target;
    add(deletes, deletionsOf(t, aliases, keep));
    for (const r of requiresOf(t, implName)) add(requires, r);
  }
  const ordered = [...group.filter(isConstructor), ...group.filter(t => !isConstructor(t))];
  for (const t of ordered) add(sources, t.sources[implName]);
  return { deletes, requires, sources, members: group.map(t => t.name), aliases };
}

module.exports = { splitPath, propRef, loadAliases, installSet, groupOf };
