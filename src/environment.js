// Print the environment of an experiment as JSON: hardware, operating system,
// and the exact versions of everything the image runs. The host fields come
// from scripts/run-all.sh, since a container cannot see them. The host name is
// left out on purpose.
//
//   node src/environment.js

const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const yaml = require("js-yaml");

const ROOT = path.resolve(__dirname, "..");
const run = (cmd, ...args) => {
  const r = spawnSync(cmd, args, { encoding: "utf-8" });
  return r.status === 0 ? (r.stdout.trim() || r.stderr.trim()) : null;
};
const version = (pkg) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, "node_modules", pkg, "package.json"), "utf-8")).version;
  } catch { return null; }
};
const lscpu = Object.fromEntries(
  (run("lscpu") || "").split("\n").map((l) => l.split(/:\s+/)).filter((l) => l.length === 2),
);
const osRelease = (() => {
  try { return /^PRETTY_NAME="?([^"\n]*)/m.exec(fs.readFileSync("/etc/os-release", "utf-8"))[1]; } catch { return null; }
})();

const presets = yaml.load(fs.readFileSync(path.join(ROOT, "config/presets.yaml"), "utf-8")).presets;
const libraries = yaml.load(fs.readFileSync(path.join(ROOT, "config/rq5_libraries.yaml"), "utf-8"));
const ecma262 = path.join(process.env.ESMETA_HOME || path.join(ROOT, "esmeta"), "ecma262");
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf-8"));

console.log(JSON.stringify({
  date: new Date().toISOString(),
  hardware: {
    cpu: lscpu["Model name"] || os.cpus()[0]?.model || null,
    sockets: Number(lscpu["Socket(s)"]) || null,
    coresPerSocket: Number(lscpu["Core(s) per socket"]) || null,
    logicalCpus: os.cpus().length,
    cpusAvailableToContainer: os.availableParallelism(),
    memoryGiB: Math.round(os.totalmem() / 2 ** 30),
    architecture: os.machine(),
  },
  host: {
    os: process.env.HOST_OS || null,
    kernel: os.release(),
    docker: process.env.HOST_DOCKER || null,
    imageId: process.env.HOST_IMAGE_ID || null,
    loadAverageAtStart: os.loadavg(),
  },
  software: {
    containerOs: osRelease,
    node: process.version,
    v8: process.versions.v8,
    java: (run("java", "-version") || "").split("\n")[0] || null,
    test262Harness: version("test262-harness"),
    webpack: version("webpack"),
  },
  presets: Object.fromEntries(Object.entries(presets).map(([name, p]) => [name, {
    ecma262: p.specVersion,
    ecma262ArtifactCommit: run("git", "-C", ecma262, "rev-parse", `${p.specVersion}^{commit}`),
    test262Commit: p.test262Commit,
    coreJs: version(`core-js-${p.coreJs}`),
  }])),
  esShims: Object.fromEntries(
    Object.keys(manifest.dependencies)
      .filter((d) => !["benchmark", "cli-table3", "core-js", "cross-env", "js-yaml", "microtime", "mocha", "terser-webpack-plugin"].includes(d))
      .map((d) => [d, version(d)]),
  ),
  rq5Libraries: Object.fromEntries(libraries.map((l) => [l.name, {
    version: l.version,
    commit: run("git", "-C", path.join(ROOT, "rq5/libs", l.name), "rev-parse", "HEAD"),
  }])),
}, null, 2));
