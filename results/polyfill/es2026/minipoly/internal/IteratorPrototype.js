// https://tc39.es/ecma262/#sec-%iterator.prototype%-object
//
// %Iterator.prototype%, the one object every iterator inherits from. It is
// older than the Iterator constructor (it was the unnamed %IteratorPrototype%),
// and the host already builds generators, array and string iterators, and its
// own helpers on it, regardless of the global Iterator binding. So the
// polyfills use the host's object when it has one (reached through an array
// iterator, as core-js does), and every module that needs %Iterator.prototype%
// requires this one: the Iterator constructor, %IteratorHelperPrototype%, and
// the Array, Map, and Set iterator prototypes.
var IteratorPrototype;

if (typeof Symbol === "function" && typeof [][Symbol.iterator] === "function") {
  var proto = Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]()));
  if (proto !== Object.prototype) IteratorPrototype = proto;
}

// a stand-in where the host has none
if (IteratorPrototype === undefined) IteratorPrototype = {};

// %Iterator.prototype% [ %Symbol.iterator% ] ( )
if (typeof IteratorPrototype[Symbol.iterator] !== "function") {
  Object.defineProperty(IteratorPrototype, Symbol.iterator, {
    value: function () {
      return this;
    },
    writable: true,
    enumerable: false,
    configurable: true,
  });
}

module.exports = IteratorPrototype;
