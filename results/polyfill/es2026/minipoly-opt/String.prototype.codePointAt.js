"use strict";

var AO__CodePointAt = require("./abstract/manual/CodePointAt");
var AO__RequireObjectCoercible = require("./abstract/RequireObjectCoercible");
var AO__ToIntegerOrInfinity = require("./abstract/ToIntegerOrInfinity");
var AO__ToString = require("./abstract/manual/ToString");

if (!String.prototype.codePointAt) {
  Object.defineProperty(String.prototype, "codePointAt", {
    value: ({ codePointAt(pos) {
    var O = this;
    AO__RequireObjectCoercible(O);
    var S = AO__ToString(O);
    var position = AO__ToIntegerOrInfinity(pos);
    var size = S.length;
    if (((position < 0) || (position >= size)))
    {
      return undefined;
    }

    var cp = AO__CodePointAt(S, position);
    return cp["CodePoint"];
  }
   }).codePointAt,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
