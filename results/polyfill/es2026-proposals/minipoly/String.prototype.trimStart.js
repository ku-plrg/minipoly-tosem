"use strict";

var AO__TrimString = require("./abstract/TrimString");
var ENUM__start = require("./internal/Enum")("start");

if (!String.prototype.trimStart) {
  Object.defineProperty(String.prototype, "trimStart", {
    value: ({ trimStart() {
    var S = this;
    return AO__TrimString(S, ENUM__start);
  }
   }).trimStart,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
