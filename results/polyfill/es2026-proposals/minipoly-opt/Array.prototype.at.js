"use strict";

var AO__Get = require("./abstract/Get");
var AO__ToIntegerOrInfinity = require("./abstract/ToIntegerOrInfinity");
var AO__ToObject = require("./abstract/manual/ToObject");
var AO__ToString = require("./abstract/manual/ToString");
var IN__LengthOfArrayLike = require("./internal/LengthOfArrayLike");

if (!Array.prototype.at) {
  Object.defineProperty(Array.prototype, "at", {
    value: ({ at(index) {
    var O = AO__ToObject(this);
    var len = IN__LengthOfArrayLike(O);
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

    return AO__Get(O, AO__ToString(k));
  }
   }).at,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
