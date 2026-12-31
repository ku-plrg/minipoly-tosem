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

// Data Setup — WeakMap only accepts objects as keys
const keys = Array.from({ length: N }, (_, i) => ({ id: i }));
const missKeys = Array.from({ length: N }, (_, i) => ({ id: i }));
const data = keys.map((k, i) => [k, `value_${i}`]);
const wmA = new WeakMap(data);

const { benchmark, runBatch, benchmarkWithSetup, runBatchWithSetup, run } = createSuite(N);

// 1. Constructor: new WeakMap(iterable)
benchmark('WeakMap.prototype.constructor', () => {
  new WeakMap(data);
});

// 2. Set: Batch set N items
runBatch('WeakMap.prototype.set', () => {
  const wm = new WeakMap();
  for (let i = 0; i < N; i++) {
    wm.set(keys[i], i);
  }
});

// 3. Get (Hit) — accumulate to prevent DCE (fix #4)
runBatch('WeakMap.prototype.get (Hit)', () => {
  let r;
  for (let i = 0; i < N; i++) {
    r = wmA.get(keys[i]);
  }
  globalThis.sink = r;
});

// 4. Get (Miss)
runBatch('WeakMap.prototype.get (Miss)', () => {
  let r;
  for (let i = 0; i < N; i++) {
    r = wmA.get(missKeys[i]);
  }
  globalThis.sink = r;
});

// 5. Has (Hit)
runBatch('WeakMap.prototype.has (Hit)', () => {
  let s = 0;
  for (let i = 0; i < N; i++) {
    s += wmA.has(keys[i]);
  }
  globalThis.sink = s;
});

// 6. Has (Miss)
runBatch('WeakMap.prototype.has (Miss)', () => {
  let s = 0;
  for (let i = 0; i < N; i++) {
    s += wmA.has(missKeys[i]);
  }
  globalThis.sink = s;
});

// 7. Delete — on a fresh collection; only the deletes are timed
runBatchWithSetup('WeakMap.prototype.delete', () => new WeakMap(data), (wm) => {
  for (let i = 0; i < N; i++) {
    wm.delete(keys[i]);
  }
});

console.log(JSON.stringify(run()));
