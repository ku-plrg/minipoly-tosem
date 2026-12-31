"use strict";

var AO__IsRegExp = require("./abstract/IsRegExp");
var AO__RequireObjectCoercible = require("./abstract/RequireObjectCoercible");
var AO__StringIndexOf = require("./abstract/StringIndexOf");
var AO__ToIntegerOrInfinity = require("./abstract/ToIntegerOrInfinity");
var AO__ToString = require("./abstract/manual/ToString");
var ENUM__not_found = require("./internal/Enum")("not-found");
var IN__clamp = require("./internal/clamp");

if (!String.prototype.includes) {
  Object.defineProperty(String.prototype, "includes", {
    value: ({ includes(searchString) {
    var position = arguments.length > 1 ? arguments[1] : undefined;
    var O = this;
    AO__RequireObjectCoercible(O);
    var S = AO__ToString(O);
    var isRegExp = AO__IsRegExp(searchString);
    if ((isRegExp === true))
    {
      throw new TypeError;
    }

    var searchStr = AO__ToString(searchString);
    var pos = AO__ToIntegerOrInfinity(position);
    var len = S.length;
    var start = IN__clamp(pos, 0, len);
    var index = AO__StringIndexOf(S, searchStr, start);
    if ((index === ENUM__not_found))
    {
      return false;
    }

    return true;
  }
   }).includes,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
