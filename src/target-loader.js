const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");

const YAML_EXTENSIONS = new Set([".yaml", ".yml"]);
const FAMILY_ORDER = new Map(
  ["Array", "String", "Iterator", "Set", "Map", "Promise", "WeakSet", "WeakMap"].map(
    (name, index) => [name, index],
  ),
);

function isYamlFile(filePath) {
  return YAML_EXTENSIONS.has(path.extname(filePath));
}

function targetSortName(name) {
  return name.replace(/\.ya?ml$/, "");
}

function compareEntries(a, b) {
  const rankA = FAMILY_ORDER.get(a.name);
  const rankB = FAMILY_ORDER.get(b.name);
  if (rankA !== undefined || rankB !== undefined) {
    return (
      (rankA ?? Number.MAX_SAFE_INTEGER) - (rankB ?? Number.MAX_SAFE_INTEGER)
    );
  }

  const nameA = targetSortName(a.name);
  const nameB = targetSortName(b.name);
  if (nameA !== nameB) {
    if (nameB.startsWith(`${nameA}.`)) return -1;
    if (nameA.startsWith(`${nameB}.`)) return 1;
  }

  return a.name.localeCompare(b.name);
}

function listYamlFiles(dirPath) {
  const entries = fs
    .readdirSync(dirPath, { withFileTypes: true })
    .sort(compareEntries);

  return entries.flatMap((entry) => {
    const entryPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) return listYamlFiles(entryPath);
    if (entry.isFile() && isYamlFile(entry.name)) return [entryPath];
    return [];
  });
}

function normalizeTargets(value, sourcePath) {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object") return [value];
  throw new Error(
    `Target config must contain a target object or list of targets: ${sourcePath}`,
  );
}

// RQ6 compares minipoly with a build without the state-machine lowering
// (polyfill/minipoly-nosm), which has the same layout as polyfill/minipoly.
function withNoSm(target) {
  const src = target.sources && target.sources.minipoly;
  if (!process.env.MINIPOLY_NOSM || !src) return target;
  const toNoSm = (s) => s.replace("./polyfill/minipoly/", "./polyfill/minipoly-nosm/");
  const required = target.requires && target.requires.minipoly;
  const requires = required
    ? { ...target.requires, "minipoly-nosm": [].concat(required).map(toNoSm) }
    : target.requires;
  return {
    ...target,
    sources: { ...target.sources, "minipoly-nosm": toNoSm(src) },
    ...(requires ? { requires } : {}),
  };
}

function readTargetFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf-8");
  const loaded = yaml.load(raw);
  if (loaded == null) return [];
  return normalizeTargets(loaded, filePath).map(withNoSm);
}

function loadTargets(targetsPath) {
  const absolutePath = path.resolve(targetsPath);
  const stat = fs.statSync(absolutePath);

  if (stat.isDirectory()) {
    return listYamlFiles(absolutePath).flatMap(readTargetFile);
  }

  if (stat.isFile()) {
    return readTargetFile(absolutePath);
  }

  throw new Error(`Unsupported targets path: ${absolutePath}`);
}

module.exports = {
  loadTargets,
};
