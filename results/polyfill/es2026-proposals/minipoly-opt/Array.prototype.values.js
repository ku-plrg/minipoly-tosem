"use strict";

var AO__CreateArrayIterator = require("./abstract/CreateArrayIterator");
var AO__ToObject = require("./abstract/manual/ToObject");
var ENUM__value = require("./internal/Enum")("value");

if (!Array.prototype.values) {
  if (Array.prototype[Symbol.iterator]) {
    Object.defineProperty(Array.prototype, "values", {
      value: Array.prototype[Symbol.iterator],
      writable: true,
      enumerable: false,
      configurable: true,
    });
  } else {
    Object.defineProperty(Array.prototype, "values", {
      value: ({ values() {
      var O = AO__ToObject(this);
      return AO__CreateArrayIterator(O, ENUM__value);
    }
     }).values,
      writable: true,
      enumerable: false,
      configurable: true,
    });

    if (!Array.prototype[Symbol.iterator]) {
      Object.defineProperty(Array.prototype, Symbol.iterator, {
        value: Array.prototype.values,
        writable: true,
        enumerable: false,
        configurable: true,
      });
    }
  }
}
