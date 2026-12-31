const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");
const readline = require("readline");

const PRESETS_PATH = path.join(process.cwd(), "config/presets.yaml");

function loadPresets() {
  const raw = yaml.load(fs.readFileSync(PRESETS_PATH, "utf-8"));
  return raw.presets;
}

function parseArgs(argv) {
  const args = argv.slice(2);
  const result = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--preset" && args[i + 1]) {
      result.preset = args[i + 1];
      i++;
    } else if (args[i] === "--es-target" && args[i + 1]) {
      result.esTarget = args[i + 1];
      i++;
    } else if (args[i] === "--core-js" && args[i + 1]) {
      result.coreJs = args[i + 1];
      i++;
    } else if ((args[i] === "--filter" || args[i] === "-f") && args[i + 1]) {
      result.filter = args[i + 1];
      i++;
    } else if (args[i] === "--targets" && args[i + 1]) {
      result.targets = args[i + 1];
      i++;
    }
  }
  return result;
}

function promptUser(presets) {
  const names = Object.keys(presets);

  return new Promise((resolve, reject) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stderr,
    });

    console.error("\nSelect preset:");
    names.forEach((name, i) => {
      const p = presets[name];
      console.error(`  ${i + 1}) ${name}  (esmeta: ${p.specVersion}, core-js: ${p.coreJs})`);
    });

    rl.question("> ", (answer) => {
      rl.close();
      const idx = parseInt(answer, 10) - 1;
      if (idx >= 0 && idx < names.length) {
        resolve(names[idx]);
      } else {
        reject(new Error(`Invalid selection: "${answer}"`));
      }
    });
  });
}

async function selectVersions(argv) {
  const presets = loadPresets();
  const args = parseArgs(argv);

  let specVersion;
  let coreJsVersion;
  let targetsPath = null;
  let test262Dir = null;

  if (args.preset) {
    const preset = presets[args.preset];
    if (!preset) {
      const valid = Object.keys(presets).join(", ");
      throw new Error(`Unknown preset: "${args.preset}". Valid presets: ${valid}`);
    }
    specVersion = preset.specVersion;
    coreJsVersion = preset.coreJs;
    targetsPath = preset.targets || null;
    test262Dir = preset.test262 || null;
  } else if (!args.esTarget && !args.coreJs) {
    const name = await promptUser(presets);
    specVersion = presets[name].specVersion;
    coreJsVersion = presets[name].coreJs;
    targetsPath = presets[name].targets || null;
    test262Dir = presets[name].test262 || null;
  }

  // CLI overrides take precedence
  if (args.esTarget) specVersion = args.esTarget;
  if (args.coreJs) coreJsVersion = args.coreJs;
  if (args.targets) targetsPath = args.targets;

  if (!specVersion || !coreJsVersion) {
    throw new Error("Both specVersion and coreJsVersion must be resolved. Use --preset, or --es-target and --core-js.");
  }

  return { specVersion, coreJsVersion, filter: args.filter || null, targets: targetsPath, test262: test262Dir };
}

module.exports = { selectVersions, loadPresets, parseArgs };
