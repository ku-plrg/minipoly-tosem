# Installing and running the MiniPoly artifact

The artifact is a self-contained Docker image. See
[REQUIREMENTS](./REQUIREMENTS.md) for the supported hardware and software, and
[README](./README.md) for the expected result of each experiment.

## 1. Get the image

Build the image from source. This needs network access during the build:

```sh
docker build -t minipoly:artifact .
```

The seven RQ5 libraries take up most of the image. To leave them out, build with
`--build-arg RQ5_LIBS=0`. The `rq5` mode then clones and installs them at run
time, which needs network access.

## 2. Check the image

```sh
docker run --rm --network none minipoly:artifact smoke
```

The output ends with `SMOKE TEST PASSED: toolchain, dependencies, and artifact
configuration are available.`

## 3. Run the experiments

Each mode runs one experiment from start to end and prints the matching table.
Running the image without an argument lists the modes.

```sh
docker run --rm --network none minipoly:artifact rq1   # Table 2:  correctness
docker run --rm --network none minipoly:artifact rq2   # Table 4:  automation (LoC)
docker run --rm --network none minipoly:artifact rq3   # Figure 11: throughput
docker run --rm --network none minipoly:artifact rq4   # Table 6:  proposals
docker run --rm                minipoly:artifact rq5   # Table 7:  npm libraries
docker run --rm --network none minipoly:artifact rq6   # Table 8:  state-machine lowering
```

Two presets in `config/presets.yaml` select the specification and the core-js
version:

| Preset | Specification | core-js | Test262 | Used by |
|---|---|---|---|---|
| `ES2026` | ES2026 | 3.47.0 | `test262/` | RQ1, RQ2, RQ3, RQ5, RQ6 |
| `PROPOSALS` | ES2026 with three proposals | 3.52.0 | `test262-proposals/` | RQ4 |

To keep the results, use `scripts/run-all.sh` as shown in the README.

## What a run does

Every mode starts with the generation pipeline (`src/run-pipeline.js`):

1. **Clean.** Remove the files of an earlier run.
2. **Generate MiniPoly.** `esmeta gen-poly` extracts the polyfills from the
   specification into `polyfill/minipoly/`.
3. **Generate MiniPoly-opt.** The same command with the rewrite rules writes to
   `polyfill/minipoly-opt/`. RQ6 also generates `polyfill/minipoly-nosm/`
   without the state-machine lowering.
4. **Select core-js.** Link the vendored version of the preset.
5. **Build and test.** Bundle each polyfill with webpack and run its Test262
   tests. RQ2, RQ3, and RQ5 skip this step.

The mode then runs its own experiment and prints the table:

| Mode | Script | Data |
|---|---|---|
| `rq1` | `src/rq1-table.js` | `output/result.json` |
| `rq2` | `src/rq2-table.js` | `output/merged-loc.json` |
| `rq3` | `src/rq3-table.js` | `output/speed.json` |
| `rq4` | `src/rq4-table.js` | `output/result.json` |
| `rq5` | `src/rq5-runner.js` | `rq5/output/rq5_result.json` |
| `rq6` | `src/rq6-table.js` | `output/result.json` |

`rq1` and `rq4` also write `output/native_audit.json`, which lists the native
functions each implementation still uses. `rq1`, `rq4`, and `rq6` write every
Test262 result to `output/tests/<implementation>.tsv`, and details of failed
tests to `logs/<implementation>/<target>/`. `rq5` writes the complete output of
every suite to `rq5/output/raw/`.

## Self-containedness

- **core-js:** both versions are installed in the image as
  `node_modules/core-js-3.47.0` and `node_modules/core-js-3.52.0`.
- **ECMA-262:** `esmeta-minipoly/ecma262.bundle` is a small git bundle with only
  the needed versions. `scripts/prepare-ecma262-git.sh` turns it into a local
  repository.
- **Test262:** `test262/` contains only the harness and the test directories the
  targets use, from upstream commit `5c8206929d81` (2026-03-20).
  `test262-proposals/` comes from commit `b0f0d0972a66` (2026-12-04). `scripts/prune-test262.js` produced it, and the image build runs
  the same script again. To add tests for another built-in, copy them from the
  upstream repository.
- **RQ5 libraries:** they are cloned, installed, and built while the image is
  built (`scripts/prepare-rq5-libs.js`).

All components are open source, and no commercial service is used.
