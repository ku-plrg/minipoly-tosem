"use strict";

var AO__CreateArrayIterator = require("./abstract/CreateArrayIterator");
var AO__ToObject = require("./abstract/manual/ToObject");
var ENUM__key = require("./internal/Enum")("key");

if (!Array.prototype.keys) {
  Object.defineProperty(Array.prototype, "keys", {
    value: ({ keys() {
    var O = AO__ToObject(this);
    return AO__CreateArrayIterator(O, ENUM__key);
  }
   }).keys,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
