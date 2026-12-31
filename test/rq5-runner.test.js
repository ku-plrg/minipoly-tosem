"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const {
  buildPreludeInstallLines,
  validateRun,
} = require("../src/rq5-runner");

test("prelude deletes every native before installing each shared source once", () => {
  const targetList = [
    {
      name: "Promise",
      deleteStmt: "Promise = undefined; globalThis.Promise = undefined;",
      sources: { "core-js": "core-js/full/promise" },
    },
    {
      name: "Promise.resolve",
      deleteStmt: "Promise = undefined; globalThis.Promise = undefined; delete globalThis.Promise;",
      sources: { "core-js": "core-js/full/promise" },
    },
  ];

  const lines = buildPreludeInstallLines("core-js", targetList);
  const deleteIndexes = lines
    .map((line, index) => line.startsWith("try { ") ? index : -1)
    .filter(index => index >= 0);
  const requireIndexes = lines
    .map((line, index) => line.startsWith("require(") ? index : -1)
    .filter(index => index >= 0);

  assert.equal(deleteIndexes.length, 2);
  assert.equal(requireIndexes.length, 1);
  assert.ok(Math.max(...deleteIndexes) < Math.min(...requireIndexes));
});

test("run validation rejects unparsed and incomplete suites", () => {
  const lib = { expectedTests: 1192 };

  assert.deepEqual(
    validateRun(lib, {
      exitCode: 1,
      signal: null,
      executionError: null,
      parseError: true,
      passed: 0,
      failed: 0,
      total: 0,
    }),
    [
      "test output could not be parsed",
      "expected 1192 tests, parsed 0",
      "test command exited with code 1",
    ],
  );

  assert.deepEqual(
    validateRun(lib, {
      exitCode: 1,
      signal: null,
      executionError: null,
      passed: 1190,
      failed: 2,
      total: 1192,
    }),
    [],
  );
});
