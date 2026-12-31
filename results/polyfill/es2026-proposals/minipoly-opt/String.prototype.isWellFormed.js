"use strict";

var AO__IsStringWellFormedUnicode = require("./abstract/IsStringWellFormedUnicode");
var AO__RequireObjectCoercible = require("./abstract/RequireObjectCoercible");
var AO__ToString = require("./abstract/manual/ToString");

if (!String.prototype.isWellFormed) {
  Object.defineProperty(String.prototype, "isWellFormed", {
    value: ({ isWellFormed() {
    var O = this;
    AO__RequireObjectCoercible(O);
    var S = AO__ToString(O);
    return AO__IsStringWellFormedUnicode(S);
  }
   }).isWellFormed,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
