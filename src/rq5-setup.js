// Shared RQ5 library setup: clone a library repo and install/build it.
// Used by src/rq5-runner.js (run time) and scripts/prepare-rq5-libs.js
// (Docker image build time, so `rq5` never downloads dependencies at runtime).

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

// The tail of stderr is where npm/node-gyp put the actual failure reason.
function errDetail(e) {
  const stderr = (e.stderr || "").toString().trim();
  return (stderr || e.message || String(e)).slice(-800);
}

// yargs 16 and 17 (used by mocha) keep CommonJS code in a file named `yargs`,
// without an extension, in an ES module package. Node.js 26 loads that file as
// an ES module and mocha crashes at startup. Point the package's CommonJS entry
// at a copy of the same file named `yargs.cjs`. Library code and tests are not
// changed.
function patchYargs(dir) {
  const patched = [];
  const visit = (nodeModules) => {
    if (!fs.existsSync(nodeModules)) return;
    for (const name of fs.readdirSync(nodeModules)) {
      if (name === ".bin" || name === ".cache") continue;
      const pkgDir = path.join(nodeModules, name);
      if (name.startsWith("@")) { visit(pkgDir); continue; }
      if (name === "yargs") {
        const manifest = path.join(pkgDir, "package.json");
        const entry = path.join(pkgDir, "yargs");
        const pkg = fs.existsSync(manifest) ? JSON.parse(fs.readFileSync(manifest, "utf-8")) : {};
        if (pkg.type === "module" && pkg.exports && fs.existsSync(entry)) {
          const redirect = (v) =>
            v === "./yargs" ? "./yargs.cjs"
              : Array.isArray(v) ? v.map(redirect)
                : v && typeof v === "object"
                  ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, redirect(x)]))
                  : v;
          fs.copyFileSync(entry, `${entry}.cjs`);
          pkg.exports = redirect(pkg.exports);
          fs.writeFileSync(manifest, JSON.stringify(pkg, null, 2));
          patched.push(pkgDir);
        }
      }
      visit(path.join(pkgDir, "node_modules"));
    }
  };
  visit(path.join(dir, "node_modules"));
  return patched;
}

/**
 * Clone lib.repo into <libsDir>/<lib.name> and install its dependencies
 * (+ optional lib.build step). Returns the library directory.
 *
 * Options:
 *   skipInstall — skip the install/build of an already-present checkout
 *                 (a fresh clone is always installed, even with skipInstall,
 *                 so a missing library never ends up without node_modules)
 *   strict      — throw on install/build failure instead of warning
 *                 (used at image-build time so a broken vendoring fails loud)
 *   installTimeoutMs — per-command timeout (default 120s)
 */
function setupLibrary(lib, { libsDir, skipInstall = false, strict = false, installTimeoutMs = 120_000 }) {
  const libDir = path.join(libsDir, lib.name);

  if (fs.existsSync(libDir) && skipInstall) {
    console.log(`  ⏭  Using cached ${lib.name}`);
    return libDir;
  }

  if (!fs.existsSync(libDir)) {
    console.log(`  📥 Cloning ${lib.repo}...`);
    execSync(`git clone --depth 1 ${lib.tag ? `--branch ${lib.tag}` : ""} ${lib.repo} ${libDir}`, {
      stdio: "pipe",
    });
  }

  console.log(`  📦 Installing dependencies...`);
  // Prefer package-lock.json over yarn.lock when both exist (yarn chokes on mixed projects)
  const installCmd = fs.existsSync(path.join(libDir, "package-lock.json"))
    ? "npm install"
    : fs.existsSync(path.join(libDir, "pnpm-lock.yaml"))
      ? "pnpm install --frozen-lockfile"
      : fs.existsSync(path.join(libDir, "yarn.lock"))
        ? "yarn install --frozen-lockfile"
        : "npm install";
  try {
    execSync(installCmd, { cwd: libDir, stdio: "pipe", timeout: installTimeoutMs });
  } catch (e) {
    console.log(`  ⚠  ${installCmd} failed, retrying with npm install...`);
    try {
      execSync("npm install", { cwd: libDir, stdio: "pipe", timeout: installTimeoutMs });
    } catch (e2) {
      if (strict) throw new Error(`${lib.name}: install failed: ${errDetail(e2)}`);
      console.log(`  ⚠  Install failed: ${e2.message.slice(0, 200)}`);
    }
  }

  patchYargs(libDir);

  // Run build if specified
  if (lib.build) {
    console.log(`  🔨 Building (${lib.build})...`);
    try {
      execSync(lib.build, { cwd: libDir, stdio: "pipe", timeout: installTimeoutMs });
    } catch (e) {
      if (strict) throw new Error(`${lib.name}: build failed: ${errDetail(e)}`);
      console.log(`  ⚠  Build warning: ${e.message.slice(0, 200)}`);
    }
  }

  return libDir;
}

module.exports = { setupLibrary, patchYargs };
