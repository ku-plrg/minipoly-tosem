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

// Data Setup
const keys = Array.from({ length: N }, (_, i) => ({ id: i }));
const missKeys = Array.from({ length: N }, (_, i) => ({ id: i }));
const data = keys.map((k, i) => [k, `value_${i}`]);
const mapA = new Map(data);

const { benchmark, runBatch, benchmarkWithSetup, runBatchWithSetup, run } = createSuite(N);

// 1. Constructor: new Map(iterable)
benchmark('Map.prototype.constructor', () => {
  new Map(data);
});

// 2. Set: Batch set N items
runBatch('Map.prototype.set', () => {
  const m = new Map();
  for (let i = 0; i < N; i++) {
    m.set(keys[i], i);
  }
});

// 3. Get (Hit) — accumulate to prevent DCE (fix #4)
runBatch('Map.prototype.get (Hit)', () => {
  let r;
  for (let i = 0; i < N; i++) {
    r = mapA.get(keys[i]);
  }
  globalThis.sink = r;
});

// 4. Get (Miss)
runBatch('Map.prototype.get (Miss)', () => {
  let r;
  for (let i = 0; i < N; i++) {
    r = mapA.get(missKeys[i]);
  }
  globalThis.sink = r;
});

// 5. Has (Hit)
runBatch('Map.prototype.has (Hit)', () => {
  let s = 0;
  for (let i = 0; i < N; i++) {
    s += mapA.has(keys[i]);
  }
  globalThis.sink = s;
});

// 6. Has (Miss)
runBatch('Map.prototype.has (Miss)', () => {
  let s = 0;
  for (let i = 0; i < N; i++) {
    s += mapA.has(missKeys[i]);
  }
  globalThis.sink = s;
});

// 7. Delete — on a fresh collection; only the deletes are timed
runBatchWithSetup('Map.prototype.delete', () => new Map(data), (m) => {
  for (let i = 0; i < N; i++) {
    m.delete(keys[i]);
  }
});

// 8. Clear — on a fresh collection; only the clear is timed
benchmarkWithSetup('Map.prototype.clear', () => new Map(data), (m) => {
  m.clear();
});

// 9. Size
runBatch('Map.prototype.size', () => {
  let s = 0;
  for (let i = 0; i < N; i++) {
    s += mapA.size;
  }
  globalThis.sink = s;
});

// 10. forEach (iteration)
runBatch('Map.prototype.forEach', () => {
  let s = 0;
  mapA.forEach(() => { s++; });
  globalThis.sink = s;
});

// 11. values (iteration)
runBatch('Map.prototype.values', () => {
  let s = 0;
  for (const v of mapA.values()) { s++; }
  globalThis.sink = s;
});

// 12. keys (iteration)
runBatch('Map.prototype.keys', () => {
  let s = 0;
  for (const v of mapA.keys()) { s++; }
  globalThis.sink = s;
});

// 13. entries (iteration)
runBatch('Map.prototype.entries', () => {
  let s = 0;
  for (const v of mapA.entries()) { s++; }
  globalThis.sink = s;
});

console.log(JSON.stringify(run()));
