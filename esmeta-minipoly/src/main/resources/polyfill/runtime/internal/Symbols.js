"use strict";
// https://tc39.es/ecma262/#sec-well-known-symbols
//
// The well-known symbols, read once at load: %Symbol.iterator% is the
// intrinsic, not whatever the global Symbol is later.
var names = [
  "asyncIterator", "hasInstance", "isConcatSpreadable", "iterator", "match",
  "matchAll", "replace", "search", "species", "split", "toPrimitive",
  "toStringTag", "unscopables",
];
var Symbols = {};
for (var i = 0; i < names.length; i++)
  Symbols[names[i]] = typeof Symbol === "function" ? Symbol[names[i]] : undefined;

module.exports = Symbols;
