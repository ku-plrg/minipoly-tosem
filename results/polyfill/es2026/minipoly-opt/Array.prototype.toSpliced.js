"use strict";

var AO__ArrayCreate = require("./abstract/manual/ArrayCreate");
var AO__CreateDataPropertyOrThrow = require("./abstract/CreateDataPropertyOrThrow");
var AO__ToIntegerOrInfinity = require("./abstract/ToIntegerOrInfinity");
var AO__ToObject = require("./abstract/manual/ToObject");
var AO__ToString = require("./abstract/manual/ToString");
var IN__GetIndex = require("./internal/GetIndex");
var IN__LengthOfArrayLike = require("./internal/LengthOfArrayLike");
var IN__clamp = require("./internal/clamp");

if (!Array.prototype.toSpliced) {
  Object.defineProperty(Array.prototype, "toSpliced", {
    value: ({ toSpliced(start, skipCount, ...items) {
    var startIsPresent = arguments.length > 0;
    var skipCountIsPresent = arguments.length > 1;
    var O = AO__ToObject(this);
    var len = IN__LengthOfArrayLike(O);
    var relativeStart = AO__ToIntegerOrInfinity(start);
    if ((relativeStart === -Infinity))
    {
      var actualStart = 0;
    }
    else
    {
      if ((relativeStart < 0))
      {
        var actualStart = Math.max((len + relativeStart), 0);
      }
      else
      {
        var actualStart = Math.min(relativeStart, len);
      }

    }

    var insertCount = items.length;
    if (!(startIsPresent))
    {
      var actualSkipCount = 0;
    }
    else
    {
      if (!(skipCountIsPresent))
      {
        var actualSkipCount = (len - actualStart);
      }
      else
      {
        var sc = AO__ToIntegerOrInfinity(skipCount);
        var actualSkipCount = IN__clamp(sc, 0, (len - actualStart));
      }

    }

    var newLen = ((len + insertCount) - actualSkipCount);
    if ((newLen > (Math.pow(2, 53) - 1)))
    {
      throw new TypeError;
    }

    var A = AO__ArrayCreate(newLen);
    var i = 0;
    var r = (actualStart + actualSkipCount);
    while ((i < actualStart))
    {
      var Pi = AO__ToString(i);
      var iValue = IN__GetIndex(O, i);
      AO__CreateDataPropertyOrThrow(A, Pi, iValue);
      i = (i + 1);
    }

    for (var _x0 = 0; _x0 < items.length; _x0++)
    {
      var E = items[_x0];
      var Pi = AO__ToString(i);
      AO__CreateDataPropertyOrThrow(A, Pi, E);
      i = (i + 1);
    }

    while ((i < newLen))
    {
      var Pi = AO__ToString(i);
      var from = AO__ToString(r);
      var fromValue = IN__GetIndex(O, r);
      AO__CreateDataPropertyOrThrow(A, Pi, fromValue);
      i = (i + 1);
      r = (r + 1);
    }

    return A;
  }
   }).toSpliced,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
