const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { selectVersions } = require("./select-versions");

const PROJECT_ROOT = process.cwd();
const MINIPOLY_DIR = path.resolve(PROJECT_ROOT, "polyfill/minipoly");
// polyfills generated with the DSL rewrite rules (-gen-poly:opt)
const MINIPOLY_OPT_DIR = path.resolve(PROJECT_ROOT, "polyfill/minipoly-opt");
// polyfills generated without the state-machine lowering (RQ6, -gen-poly:no-sm)
const MINIPOLY_NOSM_DIR = path.resolve(PROJECT_ROOT, "polyfill/minipoly-nosm");

// This pipeline runs ONLY inside the artifact's Docker image, which sets
// ESMETA_CMD=/artifact/esmeta/bin/esmeta. Host/local execution is intentionally
// unsupported — build and run via Docker (see INSTALL.md).
const ESMETA_CMD = process.env.ESMETA_CMD ? path.resolve(process.env.ESMETA_CMD) : null;
if (!ESMETA_CMD) {
  console.error(
    "This artifact runs only inside its Docker image (ESMETA_CMD is unset).\n" +
      "  docker build -t minipoly:artifact .\n" +
      "  docker run --rm minipoly:artifact\n" +
      "See INSTALL.md for details.",
  );
  process.exit(1);
}
// Toolchain root (run CWD, DSL rules dir, ESMETA_HOME) = two levels up from the
// binary: /artifact/esmeta/bin/esmeta -> /artifact/esmeta.
const ESMETA_DIR = path.dirname(path.dirname(ESMETA_CMD));
const ESMETA_HOME = ESMETA_DIR;
function esmetaArgs(args) {
  return `${ESMETA_CMD} ${args}`;
}

function run(cmd, opts = {}) {
  console.log(`\n> ${cmd}`);
  execSync(cmd, { stdio: "inherit", ...opts });
}

function rmSafe(pattern) {
  const { globSync } = require("fs");
  // Use shell rm with -f to silently ignore missing files
  try {
    execSync(`rm -rf ${pattern}`, { stdio: "ignore" });
  } catch {}
}

// Step 0: Clean all generated/temporary artifacts
function stepClean() {
  console.log("\n=== Step 0: Cleaning generated files ===");
  rmSafe(path.join(PROJECT_ROOT, "bundled"));
  rmSafe(path.join(PROJECT_ROOT, "logs"));
  for (const dir of [MINIPOLY_DIR, MINIPOLY_OPT_DIR, MINIPOLY_NOSM_DIR]) rmSafe(dir);
  rmSafe(path.join(PROJECT_ROOT, "_temp_*.json"));
  rmSafe(path.join(PROJECT_ROOT, "_entry_*.js"));
  console.log("Clean complete.");
}

// Steps 2-3: ESMeta extracts and packages the polyfills itself (gen-poly): the
// generated modules, the manual abstract operations (abstract/manual/), and
// the runtime (internal/), into one directory per configuration.
function genPoly(specVersion, outDir, flags = "") {
  run(
    esmetaArgs(
      `gen-poly -extract:target=${specVersion} ${flags} -gen-poly:out=${outDir} -silent`,
    ),
    { cwd: ESMETA_DIR, env: { ...process.env, ESMETA_HOME } },
  );
}

// Step 2: Generate minipoly (base, no DSL rules)
function stepGenerateMinipolyBase(specVersion) {
  console.log("\n=== Step 2: Generating minipoly (base) ===");
  genPoly(specVersion, MINIPOLY_DIR);
}

// Step 3: Generate minipoly-opt (with the DSL rewrite rules)
function stepGenerateMinipolyOpt(specVersion) {
  console.log("\n=== Step 3: Generating minipoly-opt ===");
  genPoly(specVersion, MINIPOLY_OPT_DIR, "-gen-poly:opt");
}

// Step 3.1 (RQ6): Generate minipoly without the state-machine lowering; the
// built-ins whose steps suspend become throwing stubs
function stepGenerateMinipolyNoSm(specVersion) {
  console.log("\n=== Step 3.1: Generating minipoly without the state-machine lowering ===");
  genPoly(specVersion, MINIPOLY_NOSM_DIR, "-gen-poly:no-sm -gen-poly:skip-unsupported");
}

// Step 3.5: Switch core-js version
function stepSwitchCoreJs(coreJsVersion) {
  console.log(`\n=== Step 3.5: Switching core-js to ${coreJsVersion} ===`);
  // Prefer a pre-vendored alias (node_modules/core-js-<version>) so the pipeline
  // needs no network during experiments — required for the self-contained
  // artifact image. Fall back to an online install for local development.
  const aliasDir = path.join(PROJECT_ROOT, "node_modules", `core-js-${coreJsVersion}`);
  const targetDir = path.join(PROJECT_ROOT, "node_modules", "core-js");
  if (fs.existsSync(aliasDir)) {
    console.log(`Using pre-vendored core-js-${coreJsVersion} (offline).`);
    fs.rmSync(targetDir, { recursive: true, force: true });
    fs.symlinkSync(aliasDir, targetDir, "dir");
  } else {
    run(`npm install core-js@${coreJsVersion} --no-save`, { cwd: PROJECT_ROOT });
  }
}

// Step 4: Run build + test
function stepRunTests(filter, targetsPath, test262Dir) {
  console.log("\n=== Step 4: Running build + tests ===");
  const filterArg = filter ? ` -f ${filter}` : "";
  const env = { ...process.env };
  if (targetsPath) env.TARGETS_PATH = targetsPath;
  if (test262Dir) env.TEST262_DIR = test262Dir;
  run(`node src/index.js all${filterArg}`, { cwd: PROJECT_ROOT, env });
}

// Main
(async () => {
  try {
    const { specVersion, coreJsVersion, filter, targets, test262 } = await selectVersions(process.argv);
    const targetsPath = targets ? path.resolve(targets) : null;
    console.log(`\nSelected: esmeta=${specVersion}, core-js=${coreJsVersion}${filter ? `, filter=${filter}` : ""}${targetsPath ? `, targets=${targetsPath}` : ""}`);

    // --skip-test: generate polyfills + switch core-js but skip build+test262.
    // Used by RQ2 (LoC only, via build-merged) and RQ5 (needs the generated
    // polyfills + core-js, but runs library suites instead of test262).
    const skipTest = process.argv.includes("--skip-test");

    stepClean();
    stepGenerateMinipolyBase(specVersion);
    stepGenerateMinipolyOpt(specVersion);
    if (process.argv.includes("--no-sm")) stepGenerateMinipolyNoSm(specVersion);
    stepSwitchCoreJs(coreJsVersion);
    if (skipTest) {
      console.log("\n=== Skipping build + tests (--skip-test) ===");
    } else {
      stepRunTests(filter, targetsPath, test262);
    }

    console.log("\n=== Pipeline complete ===");
  } catch (err) {
    console.error("\nPipeline failed:", err.message);
    process.exit(1);
  }
})();
