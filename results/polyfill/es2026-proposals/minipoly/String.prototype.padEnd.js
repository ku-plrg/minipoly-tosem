"use strict";

var AO__RequireObjectCoercible = require("./abstract/RequireObjectCoercible");
var AO__StringPaddingBuiltinsImpl = require("./abstract/StringPaddingBuiltinsImpl");
var ENUM__end = require("./internal/Enum")("end");

if (!String.prototype.padEnd) {
  Object.defineProperty(String.prototype, "padEnd", {
    value: ({ padEnd(maxLength) {
    var fillString = arguments.length > 1 ? arguments[1] : undefined;
    var O = this;
    AO__RequireObjectCoercible(O);
    return AO__StringPaddingBuiltinsImpl(O, maxLength, fillString, ENUM__end);
  }
   }).padEnd,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
