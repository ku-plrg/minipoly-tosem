"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { collectPanels } = require("../src/rq3-table");

test("a category with an unfinished benchmark has no mean", () => {
  const hz = (v) => ({ hz: v });
  const report = {
    targets: {
      Map: {
        5000: {
          methods: {
            "Map.prototype.get (Hit)": { "core-js": hz(9), minipoly: hz(4) },
            "Map.prototype.keys": { "core-js": hz(9), minipoly: hz(4) },
            "Map.prototype.clear": { "core-js": hz(9), minipoly: null },
          },
          incomplete: { minipoly: ["Map.prototype.clear"] },
        },
      },
    },
  };
  const byCategory = Object.fromEntries(
    collectPanels(report).map((p) => [p.category, p.data[5000]]),
  );
  assert.equal(byCategory.Simple.minipoly, 4);
  assert.equal(byCategory.Iterate.minipoly, null);
  assert.ok(Math.abs(byCategory.Iterate["core-js"] - 9) < 1e-9);
});
