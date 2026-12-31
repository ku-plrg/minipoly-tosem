"use strict";

var AO__ArrayCreate = require("./abstract/manual/ArrayCreate");
var AO__CreateDataPropertyOrThrow = require("./abstract/CreateDataPropertyOrThrow");
var AO__Get = require("./abstract/Get");
var AO__LengthOfArrayLike = require("./abstract/LengthOfArrayLike");
var AO__ToIntegerOrInfinity = require("./abstract/ToIntegerOrInfinity");
var AO__ToObject = require("./abstract/manual/ToObject");
var AO__ToString = require("./abstract/manual/ToString");

if (!Array.prototype.with) {
  Object.defineProperty(Array.prototype, "with", {
    value: ({ with(index, value) {
    var O = AO__ToObject(this);
    var len = AO__LengthOfArrayLike(O);
    var relativeIndex = AO__ToIntegerOrInfinity(index);
    if ((relativeIndex >= 0))
    {
      var actualIndex = relativeIndex;
    }
    else
    {
      var actualIndex = (len + relativeIndex);
    }

    if (((actualIndex >= len) || (actualIndex < 0)))
    {
      throw new RangeError;
    }

    var A = AO__ArrayCreate(len);
    var k = 0;
    while ((k < len))
    {
      var Pk = AO__ToString(k);
      if ((k === actualIndex))
      {
        var fromValue = value;
      }
      else
      {
        var fromValue = AO__Get(O, Pk);
      }

      AO__CreateDataPropertyOrThrow(A, Pk, fromValue);
      k = (k + 1);
    }

    return A;
  }
   }).with,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
