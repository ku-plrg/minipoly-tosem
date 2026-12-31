"use strict";

var AO__IsRegExp = require("./abstract/IsRegExp");
var AO__RequireObjectCoercible = require("./abstract/RequireObjectCoercible");
var AO__ToIntegerOrInfinity = require("./abstract/ToIntegerOrInfinity");
var AO__ToString = require("./abstract/manual/ToString");
var IN__SubString = require("./internal/SubString");
var IN__clamp = require("./internal/clamp");

if (!String.prototype.endsWith) {
  Object.defineProperty(String.prototype, "endsWith", {
    value: ({ endsWith(searchString) {
    var endPosition = arguments.length > 1 ? arguments[1] : undefined;
    var O = this;
    AO__RequireObjectCoercible(O);
    var S = AO__ToString(O);
    var isRegExp = AO__IsRegExp(searchString);
    if ((isRegExp === true))
    {
      throw new TypeError;
    }

    var searchStr = AO__ToString(searchString);
    var len = S.length;
    if ((endPosition === undefined))
    {
      var pos = len;
    }
    else
    {
      var pos = AO__ToIntegerOrInfinity(endPosition);
    }

    var end = IN__clamp(pos, 0, len);
    var searchLength = searchStr.length;
    if ((searchLength === 0))
    {
      return true;
    }

    var start = (end - searchLength);
    if ((start < 0))
    {
      return false;
    }

    var substring = IN__SubString(S, start, end);
    if ((substring === searchStr))
    {
      return true;
    }

    return false;
  }
   }).endsWith,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
