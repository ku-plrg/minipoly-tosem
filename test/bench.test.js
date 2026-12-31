"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const {
  mean,
  timingBatchSize,
  WARMUP_TIME_US,
  TRIALS,
} = require("../src/workload/bench");

test("benchmark protocol matches the paper", () => {
  assert.equal(WARMUP_TIME_US, 500_000);
  assert.equal(TRIALS, 5);
  assert.equal(mean([1, 2, 9]), 4);
  assert.equal(timingBatchSize(false), 100);
  assert.equal(timingBatchSize(true), 1);
});
