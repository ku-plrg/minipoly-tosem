#!/usr/bin/env node
/**
 * RQ5: Usability — Real-world library test runner with polyfill injection.
 *
 * For each library, this script:
 *   1. Clones the repo (or uses cached clone)
 *   2. Installs dependencies
 *   3. Runs the library's own test suite under different polyfill modes:
 *      - pure:         no polyfill (native baseline)
 *      - core-js:      core-js polyfills injected
 *      - es-shims:     es-shims polyfills injected (computed; omitted from the
 *                      paper table, which excludes es-shims for partial coverage)
 *      - minipoly:     minipoly polyfills injected
 *      - minipoly-opt: minipoly-opt polyfills injected
 *   4. For polyfill modes, injects via NODE_OPTIONS='--require <prelude>'
 *   5. Collects: pass/fail count, wall-clock time, polyfill call counts
 *   6. Prints the RQ5 table (Table tab:rq5): Native/core-js/minipoly/minipoly-opt.
 *
 * Usage:
 *   node src/rq5-runner.js [--lib <name>] [--impl <name>] [--skip-install] [--runs <n>]
 *
 * NOTE: the Docker image pre-vendors the libraries under rq5/libs at build
 * time (scripts/prepare-rq5-libs.js), so the entrypoint runs this with
 * --skip-install and never downloads dependencies. Four unchanged Axios tests
 * still use public DNS/HTTPS endpoints. A library missing from rq5/libs (e.g.
 * an image built with RQ5_LIBS=0) is cloned + installed online on demand.
 *
 * Config: config/rq5_libraries.yaml
 */

const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");
const Table = require("cli-table3");
const { spawnSync } = require("child_process");
const { num, fmtPass, fmtTime, fmt } = require("./rq-common");
const { loadTargets } = require("./target-loader");
const { setupLibrary } = require("./rq5-setup");

// ── Paths ──────────────────────────────────────────────────────────────────
const PROJECT_ROOT = path.resolve(__dirname, "..");
const RQ5_DIR = path.join(PROJECT_ROOT, "rq5");
const LIBS_DIR = path.join(RQ5_DIR, "libs");
const PRELUDE_DIR = path.join(RQ5_DIR, "preludes");
const OUTPUT_DIR = path.join(RQ5_DIR, "output");
const LOGS_DIR = path.join(RQ5_DIR, "logs");
const RAW_DIR = path.join(OUTPUT_DIR, "raw"); // the complete output of every run
const CONFIG_PATH = path.join(PROJECT_ROOT, "config", "rq5_libraries.yaml");
const TARGETS_PATH = process.env.TARGETS_PATH
  ? path.resolve(process.env.TARGETS_PATH)
  : path.join(PROJECT_ROOT, "config", "targets", "test262", "es2026");

[LIBS_DIR, PRELUDE_DIR, OUTPUT_DIR, LOGS_DIR, RAW_DIR].forEach(d => {
  fs.mkdirSync(d, { recursive: true });
});

// ── Parse args ─────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
function getArg(name, fallback) {
  const idx = args.indexOf(`--${name}`);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
}
const filterLib = getArg("lib", null);
const filterImpl = getArg("impl", null);
const skipInstall = args.includes("--skip-install");
const numRuns = parseInt(getArg("runs", "1"), 10);

// ── Load configs ───────────────────────────────────────────────────────────
const libraries = yaml.load(fs.readFileSync(CONFIG_PATH, "utf-8"));
const targets = loadTargets(TARGETS_PATH);

// ── What is replaced ───────────────────────────────────────────────────────
// The same deletions as RQ1 (install-set.js): every targeted built-in (spec
// aliases stay native), here for all objects at once, in one environment.
const { splitPath, loadAliases, installSet } = require("./install-set");
const ALIASES = loadAliases(targets);

// ── Implementations to test ────────────────────────────────────────────────
const IMPLS = ["pure", "core-js", "minipoly", "minipoly-opt"];
// Columns shown in the paper table (Table tab:rq5 excludes es-shims).
const TABLE_IMPLS = ["pure", "core-js", "minipoly", "minipoly-opt"];
const IMPL_LABEL = { pure: "Native", "core-js": "core-js", minipoly: "minipoly", "minipoly-opt": "minipoly-opt" };

// ── Step 1: Generate prelude scripts ───────────────────────────────────────
// A prelude script:
//   - Deletes native builtins (matching each target's deleteStmt)
//   - Requires the polyfill bundle
//   - Wraps polyfilled methods with call counters
//   - Exposes global.__polyfillCallCounts for retrieval

function generatePrelude(implName) {
  if (implName === "pure") return null; // no prelude for native

  const preludePath = path.join(PRELUDE_DIR, `prelude-${implName}.js`);

  // Group targets by the builtin they polyfill
  const lines = [];
  lines.push(`"use strict";`);
  lines.push(`// Auto-generated prelude for ${implName}`);
  lines.push(`// Tracks polyfill call counts per method`);
  lines.push(``);
  lines.push(`// Cache references before any library can mock them`);
  lines.push(`var __fs = require("fs");`);
  lines.push(`var __JSON_stringify = JSON.stringify;`);
  lines.push(`var __Date_now = Date.now;`);
  lines.push(`var __process_env = Object.assign({}, process.env);`);
  lines.push(`var __Function_prototype_toString = Function.prototype.toString;`);
  lines.push(``);
  lines.push(`global.__polyfillCallCounts = {};`);
  lines.push(`global.__polyfillStartTime = __Date_now();`);
  lines.push(``);

  // Which targeted built-ins (and aliases), and which iterator `next` methods
  // of the engine, are still the native functions once the polyfill is
  // installed: the code the polyfill reused instead of its own.
  const audit = [];
  for (const target of targets) {
    if (!target.sources[implName]) continue;
    for (const name of [target.name, ...(ALIASES.get(target.name) || [])]) {
      const { base, key, symbol } = splitPath(name);
      audit.push([name, base, key, symbol]);
    }
  }
  lines.push(`var __AUDIT = ${JSON.stringify(audit)};`);
  lines.push(`function __lookup(e) {`);
  lines.push(`  try {`);
  lines.push(`    var o = e[1].split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, globalThis);`);
  lines.push(`    if (o == null) return undefined;`);
  lines.push(`    var d = Object.getOwnPropertyDescriptor(o, e[3] ? Symbol[e[2]] : e[2]);`);
  lines.push(`    return d && (d.get || d.value);`);
  lines.push(`  } catch (err) { return undefined; }`);
  lines.push(`}`);
  lines.push(`function __nextOf(make) { try { return Object.getPrototypeOf(make()).next; } catch (err) { return undefined; } }`);
  lines.push(`var __ITERS = [`);
  lines.push(`  ["%ArrayIteratorPrototype%.next", function () { return [][Symbol.iterator](); }],`);
  lines.push(`  ["%StringIteratorPrototype%.next", function () { return ""[Symbol.iterator](); }],`);
  lines.push(`  ["%MapIteratorPrototype%.next", function () { return new Map().entries(); }],`);
  lines.push(`  ["%SetIteratorPrototype%.next", function () { return new Set().values(); }],`);
  lines.push(`];`);
  lines.push(`var __before = __AUDIT.map(__lookup);`);
  lines.push(`var __beforeNext = __ITERS.map(function (it) { return __nextOf(it[1]); });`);
  lines.push(``);

  lines.push(...buildPreludeInstallLines(implName));

  lines.push(``);
  lines.push(`// Audit, before the call counters wrap the installed functions`);
  lines.push(`var __stillNative = __AUDIT.filter(function (e, i) { return __before[i] !== undefined && __lookup(e) === __before[i]; }).map(function (e) { return e[0]; });`);
  lines.push(`__ITERS.forEach(function (it, i) { if (__beforeNext[i] !== undefined && __nextOf(it[1]) === __beforeNext[i]) __stillNative.push(it[0]); });`);
  lines.push(`if (__process_env.__RQ5_AUDIT_FILE) { try { __fs.writeFileSync(__process_env.__RQ5_AUDIT_FILE, __JSON_stringify(__stillNative)); } catch (e) {} }`);

  // core-js sets global['__core-js_shared__'] and overwrites Function.prototype.toString.
  // lodash reads __core-js_shared__ at module-load time: if set, _.isNative() throws
  // "Unsupported core-js use" for every function, crashing tests that reload lodash
  // internals (e.g. the 'should detect methods masquerading as native' test).
  // The polyfills are already installed on globals, so deleting the marker and
  // restoring toString is safe and makes all 6794 lodash tests reachable.
  if (implName === "core-js") {
    lines.push(``);
    lines.push(`// Restore Function.prototype.toString overwritten by core-js`);
    lines.push(`Function.prototype.toString = __Function_prototype_toString;`);
    lines.push(`// Remove core-js presence marker so lodash's _.isNative() does not throw`);
    lines.push(`delete global['__core-js_shared__'];`);
  }

  lines.push(``);
  lines.push(`// ── Instrument call counters ──`);
  lines.push(`// Wrap each polyfilled method to count invocations`);
  lines.push(``);

  for (const target of targets) {
    const source = target.sources[implName];
    if (!source) continue;

    const name = target.name;
    // Parse the method path to wrap it
    // e.g., "Array.from" → Array.from
    // e.g., "Array.prototype.map" → Array.prototype.map
    // e.g., "Promise.all" → Promise.all
    lines.push(`try {`);
    lines.push(`  (function() {`);
    lines.push(`    var parts = "${name}".split(".");`);
    lines.push(`    var obj = globalThis;`);
    lines.push(`    for (var i = 0; i < parts.length - 1; i++) obj = obj[parts[i]];`);
    lines.push(`    var prop = parts[parts.length - 1];`);
    lines.push(`    var orig = obj[prop];`);
    lines.push(`    if (typeof orig === "function") {`);
    lines.push(`      global.__polyfillCallCounts["${name}"] = 0;`);
    lines.push(`      var isConstructor = false;`);
    lines.push(`      try { Reflect.construct(String, [], orig); isConstructor = true; } catch(e) {}`);
    lines.push(`      var wrapped;`);
    lines.push(`      if (isConstructor) {`);
    lines.push(`        // Constructor: use Proxy to intercept both [[Call]] and [[Construct]]`);
    lines.push(`        wrapped = new Proxy(orig, {`);
    lines.push(`          apply: function(target, thisArg, args) {`);
    lines.push(`            global.__polyfillCallCounts["${name}"]++;`);
    lines.push(`            return Reflect.apply(target, thisArg, args);`);
    lines.push(`          },`);
    lines.push(`          construct: function(target, args, newTarget) {`);
    lines.push(`            global.__polyfillCallCounts["${name}"]++;`);
    lines.push(`            return Reflect.construct(target, args, newTarget);`);
    lines.push(`          }`);
    lines.push(`        });`);
    lines.push(`      } else {`);
    lines.push(`        // Non-constructor: simple wrapper`);
    lines.push(`        wrapped = function() {`);
    lines.push(`          global.__polyfillCallCounts["${name}"]++;`);
    lines.push(`          return orig.apply(this, arguments);`);
    lines.push(`        };`);
    lines.push(`        Object.defineProperty(wrapped, "length", { value: orig.length });`);
    lines.push(`        Object.defineProperty(wrapped, "name", { value: orig.name });`);
    lines.push(`      }`);
    lines.push(`      // Preserve .prototype for constructors`);
    lines.push(`      if (orig.prototype) {`);
    lines.push(`        wrapped.prototype = orig.prototype;`);
    lines.push(`      }`);
    lines.push(`      Object.defineProperty(obj, prop, {`);
    lines.push(`        value: wrapped,`);
    lines.push(`        writable: true,`);
    lines.push(`        configurable: true,`);
    lines.push(`        enumerable: Object.getOwnPropertyDescriptor(obj, prop)?.enumerable ?? true`);
    lines.push(`      });`);
    lines.push(`    }`);
    lines.push(`  })();`);
    lines.push(`} catch(e) {}`);
  }

  lines.push(``);
  lines.push(`// Register exit hook to dump call counts (uses cached refs)`);
  lines.push(`// Only write if this process actually recorded polyfill calls`);
  lines.push(`// (avoids parent process overwriting child's real data)`);
  lines.push(`process.on("exit", function() {`);
  lines.push(`  var outPath = __process_env.__RQ5_COUNTS_FILE;`);
  lines.push(`  if (!outPath) return;`);
  lines.push(`  outPath = outPath.replace(".json", "-" + process.pid + ".json");`);
  lines.push(`  try {`);
  lines.push(`    __fs.writeFileSync(outPath, __JSON_stringify({`);
  lines.push(`      callCounts: global.__polyfillCallCounts,`);
  lines.push(`      pid: process.pid,`);
  lines.push(`      elapsedMs: __Date_now() - global.__polyfillStartTime`);
  lines.push(`    }, null, 2));`);
  lines.push(`  } catch(e) { /* ignore */ }`);
  lines.push(`});`);

  fs.writeFileSync(preludePath, lines.join("\n"));
  console.log(`  ✅ Generated ${path.basename(preludePath)}`);
  return preludePath;
}

// Native deletion and polyfill installation must be separate phases. Several
// targets can share one source while using slightly different deleteStmt values
// (Promise targets are the important example). Interleaving delete + require
// can otherwise delete an already-installed polyfill and then hit Node's module
// cache instead of installing it again.
function buildPreludeInstallLines(implName, targetList = targets) {
  // %IteratorPrototype%[Symbol.iterator] stays (see install-set.js): RQ1 tests
  // that built-in on its own
  const set = installSet(null, targetList, implName, { keepIteratorProtoIterator: true });
  const deleteStatements = set.deletes;
  const sources = [...set.requires, ...set.sources.filter(src => !set.requires.includes(src))];

  const lines = ["// Delete all native built-ins before installing polyfills"];
  for (const deleteStmt of deleteStatements) {
    lines.push(`try { ${deleteStmt} } catch(e) {}`);
  }

  lines.push("", "// Install each polyfill source exactly once");
  for (const source of sources) {
    if (source.startsWith("./") || source.startsWith("../")) {
      const absPath = path.resolve(PROJECT_ROOT, source).replace(/\\/g, "/");
      lines.push(`require("${absPath}");`);
    } else if (source.endsWith(";")) {
      lines.push(source);
    } else {
      const absModule = path.resolve(PROJECT_ROOT, "node_modules", source).replace(/\\/g, "/");
      lines.push(`require("${absModule}");`);
    }
  }
  return lines;
}

// ── Step 3: Run tests ──────────────────────────────────────────────────────

function runLibraryTests(lib, libDir, implName, preludePath) {
  const countsFile = path.join(OUTPUT_DIR, `counts-${lib.name}-${implName}-${Date.now()}.json`);
  let testCmd = lib.testCmd || "npm test";

  const libBin = path.join(libDir, "node_modules", ".bin");
  const projBin = path.join(PROJECT_ROOT, "node_modules", ".bin");
  const env = {
    ...process.env,
    __RQ5_COUNTS_FILE: countsFile,
    PATH: `${libBin}${path.delimiter}${projBin}${path.delimiter}${process.env.PATH}`,
  };

  // For polyfill modes, inject via NODE_OPTIONS --require
  if (preludePath) {
    const existing = env.NODE_OPTIONS || "";
    env.NODE_OPTIONS = `--require "${preludePath}" ${existing}`.trim();
  }

  // For jest-based libraries under polyfill mode, clear the haste-map cache.
  // jest-haste-map uses v8.serialize/deserialize to cache Map instances.
  // Polyfill Maps aren't native V8 Maps, so v8.serialize flattens them to
  // plain objects. The next run's v8.deserialize returns {} without
  // Symbol.iterator, crashing `new Map(data.files)`.
  // Only clear for polyfill runs — pure mode cache is fine and needed for speed.
  if (preludePath && lib.parser === "jest") {
    try {
      const nmCacheDir = path.join(libDir, "node_modules", ".cache", "jest");
      if (fs.existsSync(nmCacheDir)) {
        fs.rmSync(nmCacheDir, { recursive: true, force: true });
        console.log(`     🗑  Cleared jest cache`);
      }
    } catch(e) { /* ignore */ }
  }

  const results = [];

  for (let run = 0; run < numRuns; run++) {
    const start = performance.now();
    let stdout = "", stderr = "";
    let executionError = null;
    let signal = null;

    try {
      const result = spawnSync("sh", ["-c", testCmd], {
        cwd: libDir,
        env,
        timeout: 300_000, // 5 min timeout
        maxBuffer: 50 * 1024 * 1024,
        encoding: "utf-8",
      });
      stdout = result.stdout || "";
      stderr = result.stderr || "";
      var exitCode = result.status;
      signal = result.signal;
      executionError = result.error ? result.error.message : null;
    } catch (e) {
      stdout = "";
      stderr = e.message;
      var exitCode = 1;
      executionError = e.message;
    }

    const elapsed = performance.now() - start;

    fs.writeFileSync(
      path.join(RAW_DIR, `${lib.name}-${implName}-run${run + 1}.log`),
      `${stdout}\n══════ STDERR ══════\n${stderr}`,
    );

    // Parse test results from output
    const parsed = parseTestOutput(lib, stdout + "\n" + stderr);
    const runResult = {
      run: run + 1,
      exitCode,
      signal,
      executionError,
      elapsed: Math.round(elapsed),
      ...parsed,
    };
    const validationErrors = validateRun(lib, runResult);

    // Write failure log if tests failed or crashed
    if (validationErrors.length > 0 || exitCode !== 0 || parsed.failed > 0) {
      const logFile = path.join(LOGS_DIR, `${lib.name}-${implName}-run${run + 1}.log`);
      const logContent = [
        `# ${lib.name} / ${implName} — run ${run + 1}`,
        `# exit code: ${exitCode}`,
        `# signal: ${signal || "none"}`,
        `# execution error: ${executionError || "none"}`,
        `# parsed: pass=${parsed.passed} fail=${parsed.failed} total=${parsed.total}`,
        `# validation: ${validationErrors.length > 0 ? validationErrors.join("; ") : "valid"}`,
        `# elapsed: ${Math.round(elapsed)}ms`,
        ``,
        `══════ STDOUT (last 200 lines) ══════`,
        stdout.split("\n").slice(-200).join("\n"),
        ``,
        `══════ STDERR (last 200 lines) ══════`,
        stderr.split("\n").slice(-200).join("\n"),
      ].join("\n");
      fs.writeFileSync(logFile, logContent);
      console.log(`     📄 Failure log: ${path.relative(PROJECT_ROOT, logFile)}`);
    }

    // Read and merge all PID-specific count files
    let callCounts = {};
    try {
      const base = countsFile.replace(".json", "");
      const dir = path.dirname(countsFile);
      const prefix = path.basename(base);
      for (const f of fs.readdirSync(dir)) {
        if (f.startsWith(prefix) && f.endsWith(".json")) {
          const fp = path.join(dir, f);
          const raw = JSON.parse(fs.readFileSync(fp, "utf-8"));
          for (const [k, v] of Object.entries(raw.callCounts || {})) {
            callCounts[k] = (callCounts[k] || 0) + v;
          }
          fs.unlinkSync(fp);
        }
      }
    } catch (e) { /* ignore */ }

    results.push({
      ...runResult,
      valid: validationErrors.length === 0,
      validationErrors,
      callCounts,
    });
  }

  return results;
}

function validateRun(lib, result) {
  const errors = [];
  if (result.executionError) errors.push(`execution error: ${result.executionError}`);
  if (result.signal) errors.push(`terminated by signal ${result.signal}`);
  if (result.parseError || result.total === 0) errors.push("test output could not be parsed");
  if (Number.isInteger(lib.expectedTests) && result.total !== lib.expectedTests) {
    errors.push(`expected ${lib.expectedTests} tests, parsed ${result.total}`);
  }
  // A non-zero test command is expected when the complete suite reports
  // assertion failures (e.g. lodash's known polyfill failures). With no parsed
  // failures it instead indicates an infrastructure/runtime failure.
  if (result.exitCode !== 0 && result.failed === 0) {
    errors.push(`test command exited with code ${result.exitCode}`);
  }
  return errors;
}

// ── Test output parsers ────────────────────────────────────────────────────

function parseTestOutput(lib, output) {
  // Try different test framework output patterns
  const parsers = [
    parseQUnit,
    parseMocha,
    parseJest,
    parseTap,
    parseVitest,
    parseGeneric,
  ];

  // Use library-specific parser if configured
  if (lib.parser) {
    const custom = { qunit: parseQUnit, mocha: parseMocha, jest: parseJest, tap: parseTap, vitest: parseVitest }[lib.parser];
    if (custom) {
      const result = custom(output);
      if (result.total > 0) return result;
    }
  }

  for (const parser of parsers) {
    const result = parser(output);
    if (result.total > 0) return result;
  }

  return { passed: 0, failed: 0, total: 0, skipped: 0, parseError: true };
}

function parseQUnit(output) {
  // "PASS: 6772  FAIL: 18  TOTAL: 6790"
  const m = output.match(/PASS:\s*(\d+)\s+FAIL:\s*(\d+)\s+TOTAL:\s*(\d+)/);
  if (m) {
    return { passed: parseInt(m[1]), failed: parseInt(m[2]), total: parseInt(m[3]), skipped: 0 };
  }
  return { passed: 0, failed: 0, total: 0, skipped: 0 };
}

function parseMocha(output) {
  // "  N passing (Xs)"  "  N failing"
  const passing = output.match(/(\d+)\s+passing/);
  const failing = output.match(/(\d+)\s+failing/);
  const pending = output.match(/(\d+)\s+pending/);
  if (passing) {
    const p = parseInt(passing[1]);
    const f = failing ? parseInt(failing[1]) : 0;
    const s = pending ? parseInt(pending[1]) : 0;
    return { passed: p, failed: f, total: p + f, skipped: s };
  }
  return { passed: 0, failed: 0, total: 0, skipped: 0 };
}

function parseJest(output) {
  // "Tests:       N passed, N total"  or  "Tests:  N failed, N passed, N total"
  const m = output.match(/Tests:\s+(?:(\d+)\s+failed,\s*)?(\d+)\s+passed,\s*(?:(\d+)\s+skipped,\s*)?(\d+)\s+total/);
  if (m) {
    const f = m[1] ? parseInt(m[1]) : 0;
    const p = parseInt(m[2]);
    const s = m[3] ? parseInt(m[3]) : 0;
    const t = parseInt(m[4]);
    return { passed: p, failed: f, total: t, skipped: s };
  }
  return { passed: 0, failed: 0, total: 0, skipped: 0 };
}

function parseTap(output) {
  // "# pass  N"  "# fail  N"
  const pass = output.match(/# pass\s+(\d+)/);
  const fail = output.match(/# fail\s+(\d+)/);
  if (pass) {
    const p = parseInt(pass[1]);
    const f = fail ? parseInt(fail[1]) : 0;
    return { passed: p, failed: f, total: p + f, skipped: 0 };
  }
  return { passed: 0, failed: 0, total: 0, skipped: 0 };
}

function parseVitest(output) {
  // "Tests  N passed (N)"  or  "Tests  N failed | N passed (N)"
  const m = output.match(/Tests\s+(?:(\d+)\s+failed\s*\|\s*)?(\d+)\s+passed\s*\((\d+)\)/);
  if (m) {
    const f = m[1] ? parseInt(m[1]) : 0;
    const p = parseInt(m[2]);
    const t = parseInt(m[3]);
    return { passed: p, failed: f, total: t, skipped: 0 };
  }
  return { passed: 0, failed: 0, total: 0, skipped: 0 };
}

function parseGeneric(output) {
  // Last resort: look for "N passed" or "N tests passed"
  const pass = output.match(/(\d+)\s+(?:tests?\s+)?pass(?:ed|ing)?/i);
  const fail = output.match(/(\d+)\s+(?:tests?\s+)?fail(?:ed|ing|ure)?/i);
  if (pass) {
    const p = parseInt(pass[1]);
    const f = fail ? parseInt(fail[1]) : 0;
    return { passed: p, failed: f, total: p + f, skipped: 0 };
  }
  return { passed: 0, failed: 0, total: 0, skipped: 0 };
}

// ── Paper table (Table tab:rq5) ──────────────────────────────────────────────

function printPaperTable(metrics) {
  const head = [
    { content: "Library", rowSpan: 2, vAlign: "center" },
    { content: "Version", rowSpan: 2, vAlign: "center" },
    { content: "Tests", rowSpan: 2, vAlign: "center" },
    ...TABLE_IMPLS.map((i) => ({ content: IMPL_LABEL[i], colSpan: 2, hAlign: "center" })),
  ];
  const table = new Table({ head, style: { head: ["cyan"], border: ["grey"] } });
  table.push(TABLE_IMPLS.flatMap(() => ["Pass (%)", "Time"]));

  const totals = Object.fromEntries(TABLE_IMPLS.map((i) => [i, { passed: 0, total: 0, timeMs: 0 }]));
  let totalTests = 0;

  for (const [name, data] of Object.entries(metrics)) {
    const impls = data.implementations;
    const tests = impls.pure?.total || Math.max(0, ...TABLE_IMPLS.map((i) => impls[i]?.total || 0));
    totalTests += tests;
    const row = [name, data.version, num(tests)];
    for (const impl of TABLE_IMPLS) {
      const r = impls[impl];
      if (r && r.total) {
        totals[impl].passed += r.passed;
        totals[impl].total += r.total;
        totals[impl].timeMs += r.avgTimeMs;
      }
      const isTool = impl === "minipoly" || impl === "minipoly-opt";
      const cell = r && r.total ? fmtPass(r.passed, r.total) : "--";
      row.push(isTool && r && r.total ? `${fmt.bold}${cell}${fmt.reset}` : cell, r && r.total ? fmtTime(r.avgTimeMs) : "--");
    }
    table.push(row);
  }

  const totalRow = [{ content: `${fmt.bold}Total${fmt.reset}`, colSpan: 2 }, `${fmt.bold}${num(totalTests)}${fmt.reset}`];
  for (const impl of TABLE_IMPLS) {
    const v = totals[impl];
    totalRow.push(
      v.total ? `${fmt.bold}${fmtPass(v.passed, v.total)}${fmt.reset}` : "--",
      v.total ? `${fmt.bold}${fmtTime(v.timeMs)}${fmt.reset}` : "--",
    );
  }
  table.push(totalRow);

  console.log("\n" + fmt.bold + "RQ5: Real-world usability across widely used JavaScript libraries" + fmt.reset);
  console.log(fmt.dim + "Consistent with Table tab:rq5. Native = unmodified built-ins; es-shims computed but omitted (partial coverage)." + fmt.reset);
  console.log(table.toString() + "\n");
}

// ── Main ───────────────────────────────────────────────────────────────────

// Load each prelude once, in a process of its own, and read back which
// targeted built-ins it left native (see generatePrelude).
function auditPreludes(preludes) {
  const audit = {};
  for (const [impl, preludePath] of Object.entries(preludes)) {
    if (!preludePath) continue;
    const file = path.join(OUTPUT_DIR, `native-audit-${impl}.json`);
    fs.rmSync(file, { force: true });
    spawnSync(process.execPath, ["-r", preludePath, "-e", ""], {
      cwd: PROJECT_ROOT,
      env: { ...process.env, __RQ5_AUDIT_FILE: file },
      encoding: "utf-8",
    });
    audit[impl] = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf-8")) : null;
  }
  fs.writeFileSync(path.join(OUTPUT_DIR, "rq5_native_audit.json"), JSON.stringify(audit, null, 2));
  return audit;
}

function printNativeAudit(audit) {
  console.log("\nBuilt-ins left native after installing each polyfill (same deletions for all;");
  console.log("spec aliases stay native and are checked too). A native left here is code the polyfill reused.");
  for (const [impl, names] of Object.entries(audit)) {
    if (names === null) console.log(`  ${impl}: audit failed`);
    else console.log(`  ${impl}: ${names.length === 0 ? "none" : names.join(", ")}`);
  }
}

async function main() {
  console.log("═══════════════════════════════════════════════════");
  console.log(" RQ5: Usability — Real-World Library Test Runner");
  console.log("═══════════════════════════════════════════════════\n");

  if (filterImpl && !IMPLS.includes(filterImpl)) {
    throw new Error(`Unknown implementation: ${filterImpl}. Use one of: ${IMPLS.join(", ")}`);
  }
  if (!Number.isInteger(numRuns) || numRuns < 1) {
    throw new Error(`--runs must be a positive integer (received: ${getArg("runs", "1")})`);
  }

  // Step 1: Generate preludes
  console.log("📝 Generating polyfill preludes...");
  const preludes = {};
  for (const impl of IMPLS) {
    preludes[impl] = generatePrelude(impl);
  }
  console.log("");
  const nativeAudit = auditPreludes(preludes);

  // Filter libraries if specified
  const libs = filterLib
    ? libraries.filter(l => l.name === filterLib)
    : libraries;

  if (libs.length === 0) {
    console.error(`No library found matching: ${filterLib}`);
    process.exit(1);
  }

  const allResults = {};

  for (const lib of libs) {
    console.log(`\n${"─".repeat(50)}`);
    console.log(`📚 ${lib.name} v${lib.version}`);
    console.log(`${"─".repeat(50)}`);

    // Setup (clone & install live in src/rq5-setup.js, shared with the
    // image-build prefetch scripts/prepare-rq5-libs.js)
    const libDir = setupLibrary(lib, { libsDir: LIBS_DIR, skipInstall });

    // Run for each implementation
    allResults[lib.name] = { version: lib.version, results: {} };

    const impls = filterImpl ? [filterImpl] : IMPLS;
    for (const impl of impls) {
      if (impl !== "pure" && !preludes[impl]) {
        console.log(`  ⏭  Skipping ${impl} (no prelude)`);
        continue;
      }

      console.log(`\n  🧪 Testing with ${impl}...`);
      const results = runLibraryTests(lib, libDir, impl, preludes[impl]);

      // Summarize
      const lastRun = results[results.length - 1];
      const avgTime = Math.round(results.reduce((s, r) => s + r.elapsed, 0) / results.length);
      const totalCalls = Object.values(lastRun.callCounts).reduce((a, b) => a + b, 0);
      const topMethods = Object.entries(lastRun.callCounts)
        .filter(([, c]) => c > 0)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

      console.log(`     Pass: ${lastRun.passed}/${lastRun.total} (${lastRun.total > 0 ? (lastRun.passed / lastRun.total * 100).toFixed(1) : 0}%)`);
      console.log(`     Time: ${avgTime}ms (avg of ${results.length} run${results.length > 1 ? "s" : ""})`);
      if (totalCalls > 0) {
        console.log(`     Polyfill calls: ${totalCalls}`);
        console.log(`     Top methods: ${topMethods.map(([m, c]) => `${m}(${c})`).join(", ")}`);
      }

      allResults[lib.name].results[impl] = {
        passed: lastRun.passed,
        failed: lastRun.failed,
        total: lastRun.total,
        skipped: lastRun.skipped,
        avgTimeMs: avgTime,
        runs: results.map(r => ({
          elapsed: r.elapsed,
          passed: r.passed,
          failed: r.failed,
          exitCode: r.exitCode,
          signal: r.signal,
          valid: r.valid,
          validationErrors: r.validationErrors,
        })),
        callCounts: lastRun.callCounts,
        totalCalls,
      };
    }
  }

  // ── Save full results ────────────────────────────────────────────────────
  const outputPath = path.join(OUTPUT_DIR, "rq5_result.json");
  fs.writeFileSync(outputPath, JSON.stringify(allResults, null, 2));
  console.log(`\n\n✅ Full results saved to ${outputPath}`);

  // ── Save metrics summary (correctness + timing, no call counts) ─────────
  const metrics = {};
  for (const [libName, data] of Object.entries(allResults)) {
    metrics[libName] = {
      version: data.version,
      implementations: {},
    };
    for (const [impl, r] of Object.entries(data.results)) {
      metrics[libName].implementations[impl] = {
        passed: r.passed,
        failed: r.failed,
        total: r.total,
        skipped: r.skipped,
        passRate: r.total > 0 ? +(r.passed / r.total * 100).toFixed(2) : 0,
        avgTimeMs: r.avgTimeMs,
        runs: r.runs,
      };
    }
  }
  const metricsPath = path.join(OUTPUT_DIR, "rq5_metrics.json");
  fs.writeFileSync(metricsPath, JSON.stringify(metrics, null, 2));
  console.log(`✅ Metrics saved to ${metricsPath}`);

  // ── Print the RQ5 paper table ────────────────────────────────────────────
  printPaperTable(metrics);
  printNativeAudit(nativeAudit);

  const invalidRuns = [];
  for (const [libName, data] of Object.entries(metrics)) {
    for (const [impl, result] of Object.entries(data.implementations)) {
      result.runs.forEach((run, index) => {
        if (!run.valid) {
          invalidRuns.push(`${libName}/${impl}/run${index + 1}: ${run.validationErrors.join("; ")}`);
        }
      });
    }
  }
  if (invalidRuns.length > 0) {
    console.error("\n❌ RQ5 did not complete all configured test suites:");
    invalidRuns.forEach(message => console.error(`   - ${message}`));
    process.exitCode = 1;
  }
}

module.exports = {
  printPaperTable,
  parseTestOutput,
  generatePrelude,
  buildPreludeInstallLines,
  validateRun,
};

if (require.main === module) {
  main().catch(e => {
    console.error(e);
    process.exit(1);
  });
}
