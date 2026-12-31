"use strict";

const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const { formatRecords, RECORD_HEADER } = require("../src/runner");
const { patchYargs } = require("../src/rq5-setup");

test("every Test262 result becomes one record", () => {
  const out = formatRecords("Array.of", [
    { file: "a.js", scenario: "default", result: { pass: true } },
    { file: "a.js", scenario: "strict mode", result: { pass: false, message: "x\n\ty" } },
  ]);
  assert.equal(out, "Array.of\ta.js\tdefault\tpass\t\nArray.of\ta.js\tstrict mode\tfail\tx y\n");
  for (const line of out.trimEnd().split("\n")) {
    assert.equal(line.split("\t").length, RECORD_HEADER.split("\t").length);
  }
});

test("the yargs patch redirects only the CommonJS entry", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "yargs-"));
  try {
    const pkg = path.join(dir, "node_modules/mocha/node_modules/yargs");
    fs.mkdirSync(pkg, { recursive: true });
    fs.writeFileSync(path.join(pkg, "yargs"), "module.exports = 7;");
    fs.writeFileSync(path.join(pkg, "package.json"), JSON.stringify({
      name: "yargs", type: "module",
      exports: { "./yargs": [{ import: "./yargs.mjs", require: "./yargs" }, "./yargs"] },
    }));
    assert.equal(patchYargs(dir).length, 1);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(pkg, "package.json"))).exports, {
      "./yargs": [{ import: "./yargs.mjs", require: "./yargs.cjs" }, "./yargs.cjs"],
    });
    assert.equal(require(path.join(pkg, "yargs.cjs")), 7);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// RQ5 is useless if a library's test runner cannot start on this Node.js
test("the mocha of every vendored RQ5 library starts", (t) => {
  const libs = ["ramda", "axios", "async", "express", "ws"].filter((l) =>
    fs.existsSync(path.join(root, "rq5/libs", l)));
  if (libs.length === 0) return t.skip("no vendored libraries");
  for (const lib of libs) {
    const cwd = path.join(root, "rq5/libs", lib);
    const r = spawnSync(path.join(cwd, "node_modules/.bin/mocha"), ["--version"], { cwd, encoding: "utf-8" });
    assert.equal(r.status, 0, `${lib}: ${r.stderr}`);
  }
});
