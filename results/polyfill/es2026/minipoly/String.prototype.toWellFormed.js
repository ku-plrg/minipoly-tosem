"use strict";

var AO__CodePointAt = require("./abstract/manual/CodePointAt");
var AO__RequireObjectCoercible = require("./abstract/RequireObjectCoercible");
var AO__ToString = require("./abstract/manual/ToString");
var AO__UTF16EncodeCodePoint = require("./abstract/manual/UTF16EncodeCodePoint");

if (!String.prototype.toWellFormed) {
  Object.defineProperty(String.prototype, "toWellFormed", {
    value: ({ toWellFormed() {
    var O = this;
    AO__RequireObjectCoercible(O);
    var S = AO__ToString(O);
    var strLen = S.length;
    var k = 0;
    var result = "";
    while ((k < strLen))
    {
      var cp = AO__CodePointAt(S, k);
      if ((cp["IsUnpairedSurrogate"] === true))
      {
        result = (result + String.fromCharCode(0xFFFD));
      }
      else
      {
        result = (result + AO__UTF16EncodeCodePoint(cp["CodePoint"]));
      }

      k = (k + cp["CodeUnitCount"]);
    }

    return result;
  }
   }).toWellFormed,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
