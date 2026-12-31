"use strict";

var AO__Set = require("./abstract/Set");
var AO__ToIntegerOrInfinity = require("./abstract/ToIntegerOrInfinity");
var AO__ToObject = require("./abstract/manual/ToObject");
var AO__ToString = require("./abstract/manual/ToString");
var IN__LengthOfArrayLike = require("./internal/LengthOfArrayLike");

if (!Array.prototype.fill) {
  Object.defineProperty(Array.prototype, "fill", {
    value: ({ fill(value) {
    var start = arguments.length > 1 ? arguments[1] : undefined;
    var end = arguments.length > 2 ? arguments[2] : undefined;
    var O = AO__ToObject(this);
    var len = IN__LengthOfArrayLike(O);
    var relativeStart = AO__ToIntegerOrInfinity(start);
    if ((relativeStart === -Infinity))
    {
      var k = 0;
    }
    else
    {
      if ((relativeStart < 0))
      {
        var k = Math.max((len + relativeStart), 0);
      }
      else
      {
        var k = Math.min(relativeStart, len);
      }

    }

    if ((end === undefined))
    {
      var relativeEnd = len;
    }
    else
    {
      var relativeEnd = AO__ToIntegerOrInfinity(end);
    }

    if ((relativeEnd === -Infinity))
    {
      var final = 0;
    }
    else
    {
      if ((relativeEnd < 0))
      {
        var final = Math.max((len + relativeEnd), 0);
      }
      else
      {
        var final = Math.min(relativeEnd, len);
      }

    }

    while ((k < final))
    {
      var Pk = AO__ToString(k);
      AO__Set(O, Pk, value, true);
      k = (k + 1);
    }

    return O;
  }
   }).fill,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
