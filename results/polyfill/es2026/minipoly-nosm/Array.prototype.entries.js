"use strict";

var AO__CreateArrayIterator = require("./abstract/CreateArrayIterator");
var AO__ToObject = require("./abstract/manual/ToObject");
var ENUM__key_value = require("./internal/Enum")("key+value");

if (!Array.prototype.entries) {
  Object.defineProperty(Array.prototype, "entries", {
    value: ({ entries() {
    var O = AO__ToObject(this);
    return AO__CreateArrayIterator(O, ENUM__key_value);
  }
   }).entries,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
