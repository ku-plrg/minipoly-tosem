"use strict";
// https://tc39.es/ecma262/#sec-asynciteratorprototype
//
// %AsyncIteratorPrototype%: the host's when it has async generators, which
// build on it; otherwise an object of its own with the one method it has.
// The host's is read without async syntax, so that an older engine parses
// this module.
var AsyncIteratorPrototype;
try {
  AsyncIteratorPrototype = Object.getPrototypeOf(Object.getPrototypeOf(
    Function("return async function* () {}")()).prototype);
} catch (e) {
  AsyncIteratorPrototype = {};
  // %AsyncIteratorPrototype% [ %Symbol.asyncIterator% ] ( )
  if (typeof Symbol === "function" && Symbol.asyncIterator)
    Object.defineProperty(AsyncIteratorPrototype, Symbol.asyncIterator, {
      value: ({ [Symbol.asyncIterator]() { return this; } })[Symbol.asyncIterator],
      writable: true,
      enumerable: false,
      configurable: true,
    });
}

module.exports = AsyncIteratorPrototype;
