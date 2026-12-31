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
const data = Array.from({ length: N }, (_, i) => ({ id: i }));
const missData = Array.from({ length: N }, (_, i) => ({ id: i }));
// Build otherData with ~50% overlap: reuse first half of data + fresh objects for rest
// (object keys use identity, so freshly created objects never overlap)
const half = Math.floor(N / 2);
const freshKeys = Array.from({ length: N }, (_, i) => ({ id: i }));
const otherData = data.slice(0, half).concat(freshKeys.slice(0, N - half));
const setA = new Set(data);
const setB = new Set(otherData);

const { benchmark, runBatch, benchmarkWithSetup, runBatchWithSetup, run } = createSuite(N);

// 1. Constructor: new Set(iterable)
benchmark('Set.prototype.constructor', () => {
  new Set(data);
});

// 2. Add: Batch add N items
runBatch('Set.prototype.add', () => {
  const s = new Set();
  for (let i = 0; i < N; i++) {
    s.add(data[i]);
  }
});

// 3. Has (Hit) — accumulate to prevent DCE (fix #4)
runBatch('Set.prototype.has (Hit)', () => {
  let s = 0;
  for (let i = 0; i < N; i++) {
    s += setA.has(data[i]);
  }
  globalThis.sink = s;
});

// 4. Has (Miss)
runBatch('Set.prototype.has (Miss)', () => {
  let s = 0;
  for (let i = 0; i < N; i++) {
    s += setA.has(missData[i]);
  }
  globalThis.sink = s;
});

// 5. Delete — on a fresh collection; only the deletes are timed
runBatchWithSetup('Set.prototype.delete', () => new Set(data), (s) => {
  for (let i = 0; i < N; i++) {
    s.delete(data[i]);
  }
});

// 6. Clear — on a fresh collection; only the clear is timed
benchmarkWithSetup('Set.prototype.clear', () => new Set(data), (s) => {
  s.clear();
});

// 7. Size
runBatch('Set.prototype.size', () => {
  let s = 0;
  for (let i = 0; i < N; i++) {
    s += setA.size;
  }
  globalThis.sink = s;
});

// 8. forEach
runBatch('Set.prototype.forEach', () => {
  let s = 0;
  setA.forEach(() => { s++; });
  globalThis.sink = s;
});

// 9. values (iteration)
runBatch('Set.prototype.values', () => {
  let s = 0;
  for (const v of setA.values()) { s++; }
  globalThis.sink = s;
});

// 10. entries
runBatch('Set.prototype.entries', () => {
  let s = 0;
  for (const v of setA.entries()) { s++; }
  globalThis.sink = s;
});

// 11. keys
runBatch('Set.prototype.keys', () => {
  let s = 0;
  for (const v of setA.keys()) { s++; }
  globalThis.sink = s;
});

// --- New Set Methods ---

benchmark('Set.prototype.union', () => {
  setA.union(setB);
});

benchmark('Set.prototype.intersection', () => {
  setA.intersection(setB);
});

benchmark('Set.prototype.difference', () => {
  setA.difference(setB);
});

benchmark('Set.prototype.symmetricDifference', () => {
  setA.symmetricDifference(setB);
});

benchmark('Set.prototype.isSubsetOf', () => {
  setA.isSubsetOf(setB);
});

benchmark('Set.prototype.isSupersetOf', () => {
  setA.isSupersetOf(setB);
});

benchmark('Set.prototype.isDisjointFrom', () => {
  setA.isDisjointFrom(setB);
});

console.log(JSON.stringify(run()));
