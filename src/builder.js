const fs = require("fs");
const path = require("path");
const webpack = require("webpack");
const TerserPlugin = require("terser-webpack-plugin");
const {
  getSafeName,
  getBundleFileName,
} = require("./util");
const { PROJECT_ROOT, BUNDLE_DIR, allTargets } = require("./config");
const { installSet } = require("./install-set");

const ImportType = {
  LIBRARY: 0,
  RELATIVE_PATH: 1,
  CODE_BLOCK: 2,
}

function determineImportType(importPath) {
  if (importPath.startsWith(".") || importPath.startsWith("./") || importPath.startsWith("../")) {
    return ImportType.RELATIVE_PATH;
  }
  if (importPath.endsWith(";")) {
    return ImportType.CODE_BLOCK;
  }
  return ImportType.LIBRARY;
}

function wrapImportAsRequire(importPath) {
  var importType = determineImportType(importPath);

  switch (importType) {
    case ImportType.LIBRARY:
      importPath = `require('${importPath}');`;
      break;
    case ImportType.RELATIVE_PATH:
      importPath = path.resolve(PROJECT_ROOT, importPath).replace(/\\/g, "/");
      importPath = `require('${importPath}');`;
      break;
    case ImportType.CODE_BLOCK:
      // leave as is
      break;
  }
  return importPath;
}

// Generate prelude of each test in test262-harness for a target (see
// install-set.js): its deletions, the modules the implementation requires
// first (a target's optional `requires`), then its sources. A module that
// throws while loading does not install its built-in, whose tests then fail;
// native-audit.js reports what is missing.
function generatePrelude(set) {
  return [
    ...set.deletes.map(stmt => `try { ${stmt} } catch (e) {}`),
    ...[...set.requires, ...set.sources].map(src => `try { ${wrapImportAsRequire(src)} } catch (e) {}`),
  ].join("\n");
}

module.exports = async function bundlePolyfill(implName, target, importPath) {
  // Ensure output directory exists
  if (!fs.existsSync(BUNDLE_DIR)) {
    fs.mkdirSync(BUNDLE_DIR, { recursive: true });
  }

  // Generate consistent filenames using util
  const safeTargetName = getSafeName(target.name);
  const entryFileName = `_temp_entry_${safeTargetName}_${implName}.js`;
  const entryPath = path.resolve(PROJECT_ROOT, entryFileName);

  const outputFileName = getBundleFileName(target.name, implName);

  const content = generatePrelude(installSet(target, allTargets, implName));
  fs.writeFileSync(entryPath, content);

  const config = {
    mode: "production",
    target: "node",
    entry: entryPath,
    output: {
      path: BUNDLE_DIR,
      filename: outputFileName,
    },
    resolve: {
      modules: [path.resolve(PROJECT_ROOT, "node_modules"), "node_modules"],
    },
    // Terser's `arrows` rewrites a short method `({ isArray(arg) { ... } }).isArray`
    // into an arrow function, which renames it ("value") and breaks the
    // built-in's `name`. The bundles stay minified without that rewrite.
    // `keep_fnames` keeps the names of function declarations and expressions
    // (es-shims' `function at(...)`), which Terser would otherwise shorten.
    optimization: {
      minimizer: [new TerserPlugin({ terserOptions: { compress: { arrows: false }, keep_fnames: true, keep_classnames: true } })],
    },
    plugins: [
      new webpack.BannerPlugin({
        banner: "var global = globalThis;",
        raw: true,
      }),
    ],
    stats: "errors-only",
  };

  try {
    await new Promise((resolve, reject) => {
      webpack(config, (err, stats) => {
        if (err) return reject(err);
        if (stats.hasErrors()) return reject(new Error(stats.toString()));
        resolve();
      });
    });
  } finally {
    if (fs.existsSync(entryPath)) fs.unlinkSync(entryPath);
  }
};
