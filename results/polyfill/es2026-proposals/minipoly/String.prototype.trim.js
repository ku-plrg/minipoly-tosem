"use strict";

var AO__TrimString = require("./abstract/TrimString");
var ENUM__start_end = require("./internal/Enum")("start+end");

if (!String.prototype.trim) {
  Object.defineProperty(String.prototype, "trim", {
    value: ({ trim() {
    var S = this;
    return AO__TrimString(S, ENUM__start_end);
  }
   }).trim,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
