const fs = require('fs');
const microtime = require('microtime');

// RQ3_QUICK=1 shortens both, for a quick check only; the reported numbers use
// the defaults.
const QUICK = process.env.RQ3_QUICK === "1";
const TARGET_TIME_US = QUICK ? 100000 : 300000; // 300ms per trial
const WARMUP_TIME_US = QUICK ? 200000 : 500000; // 500ms, as reported in the paper
const BATCH_SIZE = 100; // fn() calls between timing checks
const TRIALS = 5; // number of trials

function mean(arr) {
  return arr.reduce((sum, value) => sum + value, 0) / arr.length;
}

function timingBatchSize(isWholeCollectionBatch) {
  return isWholeCollectionBatch ? 1 : BATCH_SIZE;
}

function measureHz(fn, timingBatchSize = BATCH_SIZE) {
  // 500ms warm-up before collecting five throughput samples.
  const startWarm = microtime.now();
  while (microtime.now() - startWarm < WARMUP_TIME_US) {
    fn();
  }

  const hzSamples = [];
  const trials = [];
  for (let t = 0; t < TRIALS; t++) {
    const start = microtime.now();
    let ops = 0;
    let now = start;
    while (now - start < TARGET_TIME_US) {
      for (let b = 0; b < timingBatchSize; b++) {
        fn();
      }
      ops += timingBatchSize;
      now = microtime.now();
    }
    const durationUs = now - start;
    hzSamples.push((ops / durationUs) * 1000000);
    trials.push({ calls: ops, timedUs: durationUs, capped: false });
  }

  return { hzSamples, trials };
}

// An operation that consumes what it works on (delete, clear) needs a fresh
// collection for every call. The collections are built by setup() outside the
// timed region, and only fn(collection) is timed, so no construction cost has
// to be subtracted afterwards. They are built in pools of k, and k doubles
// while one timed stretch of k calls is shorter than MIN_TIMED_US, so that the
// clock's resolution (1us) stays small against what it measures.
const MIN_TIMED_US = 1000;
const MAX_POOL = 4096;

// The setup is not timed, but it takes real time: unoptimized Map and Set need
// O(N^2) to build a collection that clear() then empties in microseconds, so
// 300ms of timed work per trial could exceed the time limit of the whole process
// (see src/speed-test.js). A trial therefore ends after
// TARGET_TIME_US of timed work or TRIAL_WALL_US of wall-clock time, whichever
// comes first. The throughput is timed calls / timed work in both cases. The
// warm-up follows the same rule: counting the setup towards its 500ms would leave
// too few calls to warm up, and the first trial would be off.
const TRIAL_WALL_US = QUICK ? 3000000 : 10000000; // 10s per trial

function measureHzWithSetup(setup, fn) {
  let k = 1;
  function step() {
    const pool = new Array(k);
    for (let i = 0; i < k; i++) pool[i] = setup();
    const start = microtime.now();
    for (let i = 0; i < k; i++) fn(pool[i]);
    const timedUs = microtime.now() - start;
    const ops = k;
    if (timedUs < MIN_TIMED_US && k < MAX_POOL) k *= 2;
    return { ops, timedUs };
  }

  // Runs steps until targetUs of timed work or TRIAL_WALL_US of wall-clock time.
  function runFor(targetUs) {
    const start = microtime.now();
    let calls = 0;
    let timedUs = 0;
    do {
      const s = step();
      calls += s.ops;
      timedUs += s.timedUs;
      // never stop on less timed work than the clock can resolve
    } while (
      timedUs < targetUs &&
      (timedUs < MIN_TIMED_US || microtime.now() - start < TRIAL_WALL_US)
    );
    return { calls, timedUs, capped: timedUs < targetUs };
  }

  runFor(WARMUP_TIME_US); // also settles k

  const hzSamples = [];
  const trials = [];
  for (let t = 0; t < TRIALS; t++) {
    const trial = runFor(TARGET_TIME_US);
    hzSamples.push((trial.calls / trial.timedUs) * 1000000);
    trials.push(trial);
  }
  return { hzSamples, trials };
}

function createSuite(N) {
  const pending = [];

  function benchmark(name, fn) {
    pending.push({ name, fn, batch: false, order: pending.length });
  }

  function runBatch(name, fn) {
    pending.push({ name, fn, batch: true, order: pending.length });
  }

  // fn(collection) runs on a fresh collection from setup(), which is not timed
  function benchmarkWithSetup(name, setup, fn) {
    pending.push({ name, setup, fn, batch: false, order: pending.length });
  }

  function runBatchWithSetup(name, setup, fn) {
    pending.push({ name, setup, fn, batch: true, order: pending.length });
  }

  function run() {
    // Shuffle execution order to avoid sequential ordering bias
    for (let i = pending.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pending[i], pending[j]] = [pending[j], pending[i]];
    }

    // Save the names first and each result as soon as it is there: if the process
    // is killed at its time limit, src/speed-test.js still gets the benchmarks
    // that finished and knows which did not.
    const save = (line) => {
      const file = process.env.BENCH_PARTIAL_FILE;
      if (file) fs.appendFileSync(file, JSON.stringify(line) + "\n");
    };
    save({ names: pending.map((b) => b.name) });

    const executed = [];
    for (const b of pending) {
      // A runBatch callback already performs N operations and can be expensive
      // (especially for the intentionally quadratic unoptimized variants).
      // Check the clock after every callback so a 300ms trial cannot overshoot
      // by 100 whole-collection executions.
      const checkEvery = timingBatchSize(b.batch);
      let { hzSamples, trials } = b.setup
        ? measureHzWithSetup(b.setup, b.fn)
        : measureHz(b.fn, checkEvery);

      if (b.batch) {
        hzSamples = hzSamples.map(hz => hz * N);
      }

      const hz = mean(hzSamples);
      const result = { name: b.name, hz, hzSamples, trials, error: false };
      executed.push({ ...result, order: b.order });
      save({ result });
    }

    // Restore registration order for consistent output
    executed.sort((a, b) => a.order - b.order);
    return executed.map(({ order, ...result }) => result);
  }

  return { benchmark, runBatch, benchmarkWithSetup, runBatchWithSetup, run };
}

module.exports = {
  createSuite,
  mean,
  measureHz,
  measureHzWithSetup,
  timingBatchSize,
  WARMUP_TIME_US,
  TRIAL_WALL_US,
  TRIALS,
};
