const path = require("path");
const fs = require("fs");
const yaml = require("js-yaml");
const { loadTargets } = require("./target-loader");

const PROJECT_ROOT = process.cwd();

const TARGETS_PATH = process.env.TARGETS_PATH
  ? path.resolve(process.env.TARGETS_PATH)
  : path.join(PROJECT_ROOT, "config/targets/test262/es2026");
const allTargets = loadTargets(TARGETS_PATH);


const implementations = [
  ...new Set(allTargets.flatMap((item) => Object.keys(item.sources || {}))),
].toSorted();

/**
 * Match a target name against a filter pattern.
 * Supports '*' as wildcard (converted to regex).
 * e.g. "Set.prototype.*" matches "Set.prototype.add"
 */
function matchesFilter(name, pattern) {
  const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp(`^${escaped}$`).test(name);
}

/**
 * Filter targets by comma-separated glob patterns.
 * Returns all targets if filterStr is empty/null.
 */
function filterTargets(filterStr) {
  if (!filterStr) return allTargets;
  const patterns = filterStr.split(",").map((p) => p.trim()).filter(Boolean);
  return allTargets.filter((t) => patterns.some((p) => matchesFilter(t.name, p)));
}

module.exports = {
  PROJECT_ROOT,
  TEST262_DIR: path.resolve(PROJECT_ROOT, process.env.TEST262_DIR || "test262"),
  ESMETA_POLYFILL_DIR: path.resolve(
    // toolchain root: two levels up from ESMETA_CMD (Docker), else esmeta-minipoly
    process.env.ESMETA_CMD
      ? path.dirname(path.dirname(path.resolve(process.env.ESMETA_CMD)))
      : path.join(PROJECT_ROOT, "esmeta-minipoly"),
    "logs/polyfill",
  ),
  BUNDLE_DIR: path.resolve(PROJECT_ROOT, "bundled"),
  TARGETS_PATH,
  MINIPOLY_DIR: process.env.MINIPOLY_DIR
    ? path.resolve(process.env.MINIPOLY_DIR)
    : path.resolve(PROJECT_ROOT, "polyfill/minipoly"),
  implementations,
  allTargets,
  targets: allTargets,
  filterTargets,
};
