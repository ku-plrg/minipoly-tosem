#!/usr/bin/env node
// Pre-fetch the RQ5 real-world libraries (clone + install deps + build) into
// rq5/libs at Docker image-build time, so `docker run … rq5` needs no network
// for dependencies. Four unchanged Axios tests still contact public endpoints
// (the entrypoint passes --skip-install to src/rq5-runner.js).
//
// Runs inside the Dockerfile (network available at build only); needs git,
// node_modules (js-yaml), config/rq5_libraries.yaml, and src/rq5-setup.js.
// Skip it with `docker build --build-arg RQ5_LIBS=0` for a smaller image.

const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");
const { setupLibrary } = require("../src/rq5-setup");

const PROJECT_ROOT = path.resolve(__dirname, "..");
const LIBS_DIR = path.join(PROJECT_ROOT, "rq5", "libs");
const CONFIG_PATH = path.join(PROJECT_ROOT, "config", "rq5_libraries.yaml");

const libraries = yaml.load(fs.readFileSync(CONFIG_PATH, "utf-8"));
fs.mkdirSync(LIBS_DIR, { recursive: true });

console.log(`Vendoring ${libraries.length} RQ5 libraries into ${path.relative(PROJECT_ROOT, LIBS_DIR)}/ ...`);
for (const lib of libraries) {
  console.log(`\n📚 ${lib.name}@${lib.version}`);
  // strict: a broken vendoring must fail the image build, not surface as
  // mysterious rq5 failures offline. Generous timeout for cold npm caches.
  setupLibrary(lib, { libsDir: LIBS_DIR, strict: true, installTimeoutMs: 600_000 });
}

console.log(`\n✅ All ${libraries.length} RQ5 libraries vendored (no runtime dependency downloads).`);
