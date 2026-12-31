// Shared helpers for the RQ (research-question) console-table reporters.
// Each rq*-table.js reuses these so the printed tables stay consistent with the
// paper's LaTeX tables (figures/rq*.tex).

// Map a built-in / target / generated-file name to its top-level object.
// Examples:
//   "Array.prototype.at"        -> "Array"
//   "Map.js" / "Map.groupBy"    -> "Map"
//   "get:Set.prototype.size.js" -> "Set"
function objectOf(name) {
  let n = String(name);
  n = n.replace(/\.js$/, ""); // generated-file basenames
  n = n.replace(/^get:|^set:/, ""); // accessor prefixes used by get-minipoly
  // The object is the leading identifier before the first "." or "[".
  const m = n.match(/^([A-Za-z]+)/);
  if (!m) return n;
  // %SetIteratorPrototype%.next belongs to Set (likewise Map, String).
  return m[1].replace(/(.)IteratorPrototype$/, "$1");
}

// "4713" -> "4,713"
function num(n) {
  return Number(n).toLocaleString("en-US");
}

// Paper format for a correctness cell: "4,713 (100.0)".
function fmtPass(passed, total) {
  if (!total) return "--";
  const rate = ((passed / total) * 100).toFixed(1);
  return `${num(passed)} (${rate})`;
}

// Paper format for a time cell: milliseconds -> "47.1s".
function fmtTime(ms) {
  if (ms == null) return "--";
  return `${(ms / 1000).toFixed(1)}s`;
}

// Throughput like the paper's RQ4 table: 13.7M / 61.2K / 107K (~3 sig figs, so
// no trailing ".0" once the mantissa reaches 100).
function fmtHz(hz) {
  if (hz == null || !isFinite(hz) || hz <= 0) return "--";
  const f = (x) => (x >= 100 ? x.toFixed(0) : x.toFixed(1));
  if (hz >= 1e6) return `${f(hz / 1e6)}M`;
  if (hz >= 1e3) return `${f(hz / 1e3)}K`;
  return `${hz.toFixed(0)}`;
}

// ANSI helpers, matching the existing scripts' palette.
const fmt = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  grey: "\x1b[90m",
  cyan: "\x1b[36m",
  dim: "\x1b[2m",
};

module.exports = { objectOf, num, fmtPass, fmtTime, fmtHz, fmt };