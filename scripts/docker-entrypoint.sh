#!/usr/bin/env bash
# Entrypoint for the minipoly artifact image.
#   rq1              : Correctness table (Table tab:rq1)        — ES2026, all targets
#   rq2              : Automation LoC table (Table tab:rq2-loc) — generate only, no test262
#   rq3              : Performance table (fig:speed-grouped)    — collections, N = 50 … 10,000
#   rq4              : Forward-compat table (Table tab:rq4)     — proposals (Joint Iteration, Iterator Chunking, Await Dictionary)
#   rq5              : Real-world libraries (Table tab:rq5)     — dependencies vendored
#   rq6              : State-machine lowering (Table tab:rq6)   — ES2026, with and without the lowering
#   environment      : hardware and software versions, as JSON
#   smoke            : installation smoke test (< 1 minute)
#   (no argument)    : print this usage
#   <anything else>  : executed verbatim
set -euo pipefail
cd /artifact

MODE="${1:-help}"
case "$MODE" in
  rq1)
    echo "================================================================"
    echo " RQ1: Correctness — ES2026 preset, all targets, then table"
    echo "================================================================"
    node src/run-pipeline.js --preset ES2026
    node src/rq1-table.js
    exec node src/native-audit.js
    ;;
  rq2)
    echo "================================================================"
    echo " RQ2: Automation (LoC) — generate polyfills (no test262), then table"
    echo "================================================================"
    node src/run-pipeline.js --preset ES2026 --skip-test
    exec node src/rq2-table.js
    ;;
  rq3)
    echo "================================================================"
    echo " RQ3: Performance — Set, Map, WeakSet, WeakMap, N = 50 … 10,000"
    echo "================================================================"
    node src/run-pipeline.js --preset ES2026 --skip-test
    node src/index.js build --targets ./config/targets/speed-benchmark/collections
    node src/index.js speed
    exec node src/rq3-table.js
    ;;
  rq4)
    echo "================================================================"
    echo " RQ4: Forward compatibility — proposals, correctness"
    echo "================================================================"
    node src/run-pipeline.js --preset PROPOSALS
    node src/rq4-table.js
    TARGETS_PATH=./config/targets/test262/proposals exec node src/native-audit.js
    ;;
  rq5)
    echo "================================================================"
    echo " RQ5: Real-world libraries — runs 7 pre-vendored library suites"
    echo "   Libraries are baked into the image at build time (rq5/libs)."
    echo "   Only libs missing from rq5/libs are cloned/installed online."
    echo "================================================================"
    node src/run-pipeline.js --preset ES2026 --skip-test
    exec node src/rq5-runner.js --skip-install "${@:2}"
    ;;
  rq6)
    echo "================================================================"
    echo " RQ6: State-machine lowering — ES2026, minipoly vs. minipoly-nosm"
    echo "================================================================"
    MINIPOLY_NOSM=1 node src/run-pipeline.js --preset ES2026 --no-sm
    MINIPOLY_NOSM=1 exec node src/rq6-table.js
    ;;
  environment)
    exec node src/environment.js
    ;;
  smoke)
    echo "================================================================"
    echo " MiniPoly artifact smoke test"
    echo "================================================================"
    test -x "$ESMETA_CMD"
    node --test test/*.test.js
    echo "SMOKE TEST PASSED: toolchain, dependencies, and artifact configuration are available."
    ;;
  help|-h|--help)
    cat <<'EOF'
Usage: docker run --rm minipoly:artifact <mode>

Modes (one per research question in the paper):
  rq1    Correctness (Table 2)          — ES2026 preset, all targets, test262
  rq2    Automation / LoC (Table 4)     — generate polyfills only, no test262
  rq3    Performance (Figure 11)        — collections throughput, N = 50 … 10,000
  rq4    Forward compat (Table 6)       — proposals: Joint Iteration, Iterator Chunking, Await Dictionary
  rq5    Real-world libraries (Table 7) — 7 pre-vendored library test suites
  rq6    State-machine lowering (Table 8) — ES2026 with and without the lowering
  environment  Hardware and software versions, as JSON
  smoke  Installation smoke test        — completes in under one minute

Any other command is executed verbatim inside the container.
See INSTALL.md for details.
EOF
    ;;
  *)
    exec "$@"
    ;;
esac
