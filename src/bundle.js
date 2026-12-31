const fs = require("fs");
const process = require("process");
const config = require("./config");
const bundlePolyfill = require("./builder");
const { getBundleFilePath } = require("./util");
const { installSet } = require("./install-set");

async function runBuilds() {
  console.log("📦 Starting Build Phase...");

  let hasErrors = false;
  // Track already-built bundles by content key (implName::deleteStmt::sourcePath)
  const builtBundles = new Map();
  let reusedCount = 0;

  for (const target of config.targets) {
    console.log(`\n🔹 Target: ${target.name}`);

    for (const implName of config.implementations) {
      const sourcePath = target.sources[implName];
      if (!sourcePath) {
        console.log(`   - Skipping [${implName}]: No source defined.`);
        continue;
      }

      // a bundle installs the implementation for the whole object of the
      // target, so the targets of one object share it
      const set = installSet(target, config.allTargets, implName);
      const contentKey = `${implName}::${set.deletes.join(";")}::${set.requires.join(",")}::${set.sources.join(",")}`;
      const destPath = getBundleFilePath(target.name, implName);

      if (builtBundles.has(contentKey)) {
        const existingPath = builtBundles.get(contentKey);
        process.stdout.write(`   - Bundling [${implName}]... `);
        try {
          fs.copyFileSync(existingPath, destPath);
          reusedCount++;
          console.log("✅ (reused)");
        } catch (e) {
          console.log(`❌\n     Error copying bundle: ${e.message}`);
          hasErrors = true;
        }
        continue;
      }

      process.stdout.write(`   - Bundling [${implName}]... `);
      try {
        await bundlePolyfill(implName, target, sourcePath);
        builtBundles.set(contentKey, destPath);
        console.log("✅");
      } catch (e) {
        console.log(`❌\n     Error: ${e.message}`);
        hasErrors = true;
      }
    }
  }

  console.log(`\n✨ Build Phase Complete. (${reusedCount} bundle(s) reused)\n`);
  return !hasErrors;
}

module.exports = runBuilds;
