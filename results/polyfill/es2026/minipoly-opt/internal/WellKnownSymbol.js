// https://tc39.es/ecma262/#sec-well-known-symbols
//
// A well-known symbol (e.g. %Symbol.iterator%) is a value of the
// specification, the same for all code, and not the property of whatever the
// global Symbol is when an algorithm runs: ECMAScript code may replace that
// binding. So the host's Symbol is read once, when the library loads, and
// generated code takes each well-known symbol from here.
var $Symbol = typeof Symbol === "function" ? Symbol : undefined;

function IN__WellKnownSymbol(name) {
  // a host without symbols has no such property key
  return $Symbol === undefined ? undefined : $Symbol[name];
}

module.exports = IN__WellKnownSymbol;
