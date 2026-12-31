"use strict";

var AO__RequireObjectCoercible = require("./abstract/RequireObjectCoercible");
var AO__StringPaddingBuiltinsImpl = require("./abstract/StringPaddingBuiltinsImpl");
var ENUM__start = require("./internal/Enum")("start");

if (!String.prototype.padStart) {
  Object.defineProperty(String.prototype, "padStart", {
    value: ({ padStart(maxLength) {
    var fillString = arguments.length > 1 ? arguments[1] : undefined;
    var O = this;
    AO__RequireObjectCoercible(O);
    return AO__StringPaddingBuiltinsImpl(O, maxLength, fillString, ENUM__start);
  }
   }).padStart,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
