# MiniPoly Artifact

Artifact for the paper **Suspension-Aware Extraction of JavaScript Polyfills
from Language Specification**

MiniPoly extracts JavaScript polyfills from the ECMA-262 specification. It
lowers built-ins that suspend their execution, such as iterators and
`Array.fromAsync`, to state machines, and it optionally optimizes keyed
collections with declarative rewrite rules. This artifact generates the
polyfills and evaluates them with Test262, throughput benchmarks, and the test
suites of seven real-world npm libraries.

The artifact is a self-contained Docker image. The smoke test, RQ1–RQ4, and RQ6
run without network access. The RQ5 dependencies are vendored, but four
unmodified Axios tests contact public DNS/HTTPS endpoints, so RQ5 needs network
access to reproduce the paper's counts exactly.

## Contents

| Path | Contents |
|---|---|
| `Dockerfile` | Builds the whole image from this directory |
| `config/` | Specification presets, target built-ins, and the RQ5 library list |
| `esmeta-minipoly/` | ESMeta with the MiniPoly generator, its runtime library, the rewrite rules, and the ECMA-262 sources |
| `src/` | Experiment pipeline, one table script per research question, and the benchmark workloads |
| `scripts/` | Image build scripts and the image entrypoint |
| `test/` | Unit and layout tests run by the smoke test |
| `results/` | Our raw results, generated polyfills, tables, and environment |
| `test262/` | The part of Test262 that the ES2026 targets use |
| `test262-proposals/` | A newer Test262 subset for the RQ4 proposals |
| `report/` | The technical report with the full semantics and proofs (`report.pdf`, built from `report.tex` in the paper's sources), and their Lean 4 mechanization (`report/lean/`, see its README) |

See [INSTALL](./INSTALL.md) for building the image and for how a run works,
[REQUIREMENTS](./REQUIREMENTS.md) for hardware and software, and
[THIRD_PARTY-NOTICES](./THIRD_PARTY-NOTICES.md) for bundled components.

## Getting Started (Part 1)

### 1. Build the image

This needs internet access:

```sh
docker build -t minipoly:artifact .
```

Do not run the RQ3 benchmarks under CPU emulation.

### 2. Run the smoke test

```sh
docker run --rm --network none minipoly:artifact smoke
```

It finishes in under one minute. The output reports eight passing tests and ends
with:

```text
SMOKE TEST PASSED: toolchain, dependencies, and artifact configuration are available.
```

### 3. Generate and test one polyfill

This command extracts the polyfills from ES2026, then builds and tests only
`Array.of`. It takes well under a minute on a recent machine:

```sh
docker run --rm --network none minipoly:artifact \
  node src/run-pipeline.js --preset ES2026 -f Array.of
```

The final table should show 32/32 passing tests for `native`, `minipoly`, and
`minipoly-opt`, and 30/32 for `core-js`. There is no es-shims polyfill for
`Array.of`, so its column is empty.

### 4. List the experiments

```sh
docker run --rm --network none minipoly:artifact help
```

## Step-by-Step Reproduction (Part 2)

### Paper claims supported by this artifact

| Research question | Paper result | Command | Evidence produced |
|---|---|---|---|
| RQ1: Correctness | Table 2 | `rq1` | Test262 pass counts and times for Native, core-js, es-shims, MiniPoly, and MiniPoly-opt |
| RQ2: Automation | Table 4 | `rq2` | Generated and manual LoC, baseline LoC, rewrite-rule LoC, and the automation ratio |
| RQ3: Optimization | Figure 11 | `rq3` | Throughput of Map, Set, WeakMap, and WeakSet for N = 50 to 10,000 |
| RQ4: Forward compatibility | Table 6 | `rq4` | Test262 pass counts for three proposals beyond ES2026 |
| RQ5: Real-world usability | Table 7 | `rq5` | Test-suite pass counts and times for seven npm libraries |
| RQ6: State-machine lowering | Figure 12 and Table 8 | `rq6` | Test262 pass counts with and without the lowering |

Correctness and LoC counts should match the paper exactly. Times and throughput
depend on the machine, so compare their trends and ratios instead.

The commands are independent and can run in any order.

### Preserve outputs

Results disappear with the container unless host directories are mounted. This
script runs the experiments one after another and keeps everything they produce:

```sh
scripts/run-all.sh artifact-results              # all six
scripts/run-all.sh artifact-results rq1 rq4      # only some
```

For each experiment, the results directory then contains:

| Path | Contents |
|---|---|
| `status.txt` | Exit code of each experiment |
| `<rq>.log` | Console output, which ends with the table |
| `<rq>/output/` | Raw results |
| `<rq>/output/tests/<implementation>.tsv` | RQ1, RQ4, RQ6: one line for every Test262 result |
| `<rq>/output/raw/` | RQ5: the complete output of every test suite |
| `<rq>/logs/` | Details of the failed tests |
| `<rq>/polyfill/` | RQ1, RQ4, RQ6: the generated polyfills |
| `<rq>/environment.json` | Hardware and exact versions |

[`results/`](./results/README.md) contains our own results in this form.

### RQ1 — Correctness (Table 2)

```sh
docker run --rm --network none minipoly:artifact rq1
```

This generates the polyfills for 127 ES2026 built-ins and runs their 9,667
Test262 tests. Expected totals:

| Implementation | Passed |
|---|---|
| Native | 9,667 / 9,667 |
| core-js 3.47.0 | 9,186 / 9,667 |
| es-shims | 7,448 / 8,100 (supported subset) |
| MiniPoly | 9,645 / 9,667 |
| MiniPoly-opt | 9,645 / 9,667 |

The paper attributes MiniPoly's 22 failures to inherent limitations of
polyfills.

After the table, the command lists which native functions each implementation
still uses. This is a check of the setup, not a paper result.

### RQ2 — Automation (Table 4)

```sh
docker run --rm --network none minipoly:artifact rq2
```

Expected totals:

| Implementation | Auto LoC | Manual LoC |
|---|---|---|
| core-js | — | 20,483 |
| es-shims | — | 42,338 |
| MiniPoly | 14,364 | 3,449 |
| MiniPoly-opt | 14,045 | 4,074 |

MiniPoly-opt also uses 25 rewrite rules (267 LoC). The command prints the
automation ratio of 80.6% and the 5.9× and 12.3× reductions in manual code
compared to core-js and es-shims.

### RQ3 — Optimization (Figure 11)

```sh
docker run --rm --network none minipoly:artifact rq3
```

This is the longest experiment. It takes one to two hours. For a quick check with only N = 50 and N = 1,000 and shorter trials, set
`RQ3_QUICK`:

```sh
docker run --rm --network none -e RQ3_QUICK=1 minipoly:artifact rq3
```

The paper uses the full run, with a 500 ms warm-up followed by five 300 ms
trials per method, and reports their mean. The key claims are:

- **Simple** operations of unoptimized MiniPoly slow down with O(N), while
  MiniPoly-opt stays near constant.
- **Iterate** operations of MiniPoly-opt have the same O(N) complexity as
  core-js, at about 60% of its throughput.
- **Composite** operations of unoptimized MiniPoly are quadratic, while
  MiniPoly-opt restores O(N). The `WeakMap` and `WeakSet` constructors reach
  about 60% and 35% of the throughput of core-js.

The curve shapes and relative order are the reproducible evidence, not the
absolute numbers.

**Trials of `clear` and `delete`.** These operations consume their input, so
each call gets a fresh collection, which is built outside the timed region.
Building one can take far longer than the operation itself. For these two
methods, the warm-up and each trial therefore end after their timed work (500 ms
and 300 ms) or after 10 seconds in total, whichever comes first.
`output/speed.json` records the calls and timed work of every trial and marks
the ones that reached the 10 seconds as `capped`.

**Timeouts.** Each benchmark process, which measures all methods of one object
at one N, has a 900-second limit. If a process reaches it, the runner keeps the
methods that finished, lists the others under `incomplete` in
`output/speed.json`, and continues. The table shows `--` for a category with an
unfinished method. A timeout says nothing about the throughput of a single
method. The table also shows `--` for es-shims on `WeakMap` and `WeakSet`, which
it does not support.

### RQ4 — Forward compatibility (Table 6)

```sh
docker run --rm --network none minipoly:artifact rq4
```

RQ4 generates polyfills from ES2026 extended with three proposals and runs their
506 Test262 tests:

- Joint Iteration: `Iterator.zip` and `Iterator.zipKeyed`
- Iterator Chunking: `Iterator.prototype.chunks` and `Iterator.prototype.windows`
- Await Dictionary: `Promise.allKeyed` and `Promise.allSettledKeyed`

It compares against core-js 3.52.0, which supports these proposals.

Expected totals:

| Implementation | Passed |
|---|---|
| core-js 3.52.0 | 486 / 506 |
| es-shims | 498 / 506 |
| MiniPoly | 506 / 506 |
| MiniPoly-opt | 506 / 506 |

### RQ5 — Real-world usability (Table 7)

```sh
docker run --rm minipoly:artifact rq5
```

This runs the official test suites of lodash, underscore, ramda, axios, async,
express, and ws (10,794 tests in total) with Native, core-js, MiniPoly, and
MiniPoly-opt. The libraries and their dependencies are inside the image, so
nothing is installed at run time.

Expected totals:

| Implementation | Passed |
|---|---|
| Native | 10,794 / 10,794 |
| core-js | 10,771 / 10,794 |
| MiniPoly | 10,771 / 10,794 |
| MiniPoly-opt | 10,771 / 10,794 |

All 23 failures are assertions of the lodash suite. Two things differ from a
plain run of the suites, both because of Node.js 26, and both apply to every
implementation:

- One server test of ws is left out, because the HTTP server of this Node.js
  version rejects its request before ws sees it. The ws developers skip it too.
- The `yargs` package that mocha uses to read its command line cannot be loaded
  by Node.js 26, so its entry file is renamed after installation
  (`src/rq5-setup.js`).

`output/raw/` keeps the complete output of every suite. All suites except lodash
list each test. Lodash lists only failures and the number of passed assertions.

Four Axios tests contact public DNS, Google, and Postman Echo. With
`--network none` they fail for every implementation, including Native, and the
other tests still run. The runner exits with an error on a crash, a timeout, a
parse failure, or an incomplete suite. Failed assertions in a complete suite are
reported as results.

To run a single library and implementation:

```sh
docker run --rm --network none minipoly:artifact rq5 --lib ramda --impl core-js
```

### RQ6 — State-machine lowering (Figure 12 and Table 8)

```sh
docker run --rm --network none minipoly:artifact rq6
```

This generates the ES2026 polyfills with and without the state-machine lowering
and runs Test262 on both. Without the lowering, a built-in that may suspend
becomes a function that throws. The table lists the built-ins that pass fewer
tests without the lowering.

Expected totals: 26 built-ins need the lowering. With it, they pass all 1,254 of
their tests, and without it 362. The other 101 built-ins pass 8,391 of 8,413
tests.

### Using and extending MiniPoly

Important locations inside the image:

| Path | Contents |
|---|---|
| `/artifact/config/targets/` | Target built-ins with their tests and baseline sources |
| `/artifact/esmeta/src/main/resources/polyfill/rules/` | Rewrite rules |
| `/artifact/esmeta/src/main/resources/polyfill/runtime/abstract/manual/` | Manually written abstract operations |
| `/artifact/esmeta/src/main/resources/polyfill/runtime/internal/` | Runtime library |
| `/artifact/polyfill/minipoly/`, `/artifact/polyfill/minipoly-opt/` | Generated polyfills, created by a run |
| `/artifact/src/workload/` | RQ3 workloads |

Open a shell in the container to change any of them:

```sh
docker run --rm -it --network none minipoly:artifact bash
```

- **Another built-in:** add a YAML file under
  `config/targets/test262/es2026/`, using an existing file as a template, and
  run `node src/run-pipeline.js --preset ES2026 -f <name>`. The image contains
  only the Test262 directories that the current targets use, so copy the tests
  of a new built-in into `test262/test/built-ins/` first.
- **Another optimization:** add or change a file under `polyfill/rules/`, rerun
  the pipeline, and compare `polyfill/minipoly/` with `polyfill/minipoly-opt/`.

Each run regenerates `polyfill/`, so do not edit the files there.

### Paper claims not supported by the artifact

The artifact does not establish the paper's novelty, its literature survey, its
explanations of third-party failures, or its claims about future maintenance
effort. It does not reproduce external issue reports, and it does not cover
JavaScript engines other than the pinned Node.js version.

### Provenance, ethics, and legal scope

This artifact contains no personal data or human-subject research material.
ECMA-262, Test262, ESMeta, the baseline polyfills, and the RQ5 libraries are
third-party open-source components under their own licenses, listed in
[THIRD_PARTY-NOTICES](./THIRD_PARTY-NOTICES.md). The original MiniPoly material
is under the [BSD 3-Clause License](./LICENSE.md). The only external requests at
run time are those of the four Axios tests described above.
