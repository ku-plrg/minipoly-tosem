"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

test("artifact package contains the required files and metadata", () => {
  const required = [
    "README.md",
    "REQUIREMENTS.md",
    "LICENSE.md",
    "THIRD_PARTY-NOTICES.md",
    "Dockerfile",
  ];
  for (const file of required) {
    assert.ok(fs.statSync(path.join(root, file)).isFile(), `${file} is missing`);
  }

  const readme = read("README.md");
  assert.match(readme, /^## Getting Started \(Part 1\)$/m);
  assert.match(readme, /^## Step-by-Step Reproduction \(Part 2\)$/m);
  assert.match(readme, /SMOKE TEST PASSED/);

  assert.equal(require("../package.json").license, "BSD-3-Clause");
  assert.match(read("LICENSE.md"), /^BSD 3-Clause License$/m);
  assert.match(
    read("Dockerfile"),
    /COPY Dockerfile README\.md .* THIRD_PARTY-NOTICES\.md/,
  );
});
