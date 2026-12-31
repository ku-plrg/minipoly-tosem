"use strict";

var AO__RequireObjectCoercible = require("./abstract/RequireObjectCoercible");
var AO__ToIntegerOrInfinity = require("./abstract/ToIntegerOrInfinity");
var AO__ToString = require("./abstract/manual/ToString");
var IN__SubString = require("./internal/SubString");

if (!String.prototype.at) {
  Object.defineProperty(String.prototype, "at", {
    value: ({ at(index) {
    var O = this;
    AO__RequireObjectCoercible(O);
    var S = AO__ToString(O);
    var len = S.length;
    var relativeIndex = AO__ToIntegerOrInfinity(index);
    if ((relativeIndex >= 0))
    {
      var k = relativeIndex;
    }
    else
    {
      var k = (len + relativeIndex);
    }

    if (((k < 0) || (k >= len)))
    {
      return undefined;
    }

    return IN__SubString(S, k, (k + 1));
  }
   }).at,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
