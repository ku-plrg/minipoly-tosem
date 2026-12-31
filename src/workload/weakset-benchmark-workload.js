const { createSuite } = require('./bench');

// 1. Load the polyfill if a path is provided
const bundlePath = process.argv[2];
if (bundlePath) {
  try {
    require(bundlePath);
  } catch (e) {
    console.error(`Failed to load bundle: ${bundlePath}`);
    process.exit(1);
  }
}

const N = parseInt(process.argv[3], 10);

// Data Setup — WeakSet only accepts objects as keys
const data = Array.from({ length: N }, (_, i) => ({ id: i }));
const missData = Array.from({ length: N }, (_, i) => ({ id: i }));
const wsA = new WeakSet(data);

const { benchmark, runBatch, benchmarkWithSetup, runBatchWithSetup, run } = createSuite(N);

// 1. Constructor: new WeakSet(iterable)
benchmark('WeakSet.prototype.constructor', () => {
  new WeakSet(data);
});

// 2. Add: Batch add N items
runBatch('WeakSet.prototype.add', () => {
  const ws = new WeakSet();
  for (let i = 0; i < N; i++) {
    ws.add(data[i]);
  }
});

// 3. Has (Hit) — accumulate to prevent DCE (fix #4)
runBatch('WeakSet.prototype.has (Hit)', () => {
  let s = 0;
  for (let i = 0; i < N; i++) {
    s += wsA.has(data[i]);
  }
  globalThis.sink = s;
});

// 4. Has (Miss)
runBatch('WeakSet.prototype.has (Miss)', () => {
  let s = 0;
  for (let i = 0; i < N; i++) {
    s += wsA.has(missData[i]);
  }
  globalThis.sink = s;
});

// 5. Delete — on a fresh collection; only the deletes are timed
runBatchWithSetup('WeakSet.prototype.delete', () => new WeakSet(data), (ws) => {
  for (let i = 0; i < N; i++) {
    ws.delete(data[i]);
  }
});

console.log(JSON.stringify(run()));
