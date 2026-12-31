"use strict";

var AO__TrimString = require("./abstract/TrimString");
var ENUM__end = require("./internal/Enum")("end");

if (!String.prototype.trimEnd) {
  Object.defineProperty(String.prototype, "trimEnd", {
    value: ({ trimEnd() {
    var S = this;
    return AO__TrimString(S, ENUM__end);
  }
   }).trimEnd,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
