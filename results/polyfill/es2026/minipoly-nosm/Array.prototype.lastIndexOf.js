"use strict";

var AO__Get = require("./abstract/Get");
var AO__HasProperty = require("./abstract/HasProperty");
var AO__IsStrictlyEqual = require("./abstract/manual/IsStrictlyEqual");
var AO__LengthOfArrayLike = require("./abstract/LengthOfArrayLike");
var AO__ToIntegerOrInfinity = require("./abstract/ToIntegerOrInfinity");
var AO__ToObject = require("./abstract/manual/ToObject");
var AO__ToString = require("./abstract/manual/ToString");

if (!Array.prototype.lastIndexOf) {
  Object.defineProperty(Array.prototype, "lastIndexOf", {
    value: ({ lastIndexOf(searchElement) {
    var fromIndexIsPresent = arguments.length > 1;
    var fromIndex = arguments.length > 1 ? arguments[1] : undefined;
    var O = AO__ToObject(this);
    var len = AO__LengthOfArrayLike(O);
    if ((len === 0))
    {
      return -1;
    }

    if ((fromIndexIsPresent))
    {
      var n = AO__ToIntegerOrInfinity(fromIndex);
    }
    else
    {
      var n = (len - 1);
    }

    if ((n === -Infinity))
    {
      return -1;
    }

    if ((n >= 0))
    {
      var k = Math.min(n, (len - 1));
    }
    else
    {
      var k = (len + n);
    }

    while ((k >= 0))
    {
      var Pk = AO__ToString(k);
      var kPresent = AO__HasProperty(O, Pk);
      if ((kPresent === true))
      {
        var elementK = AO__Get(O, Pk);
        if ((AO__IsStrictlyEqual(searchElement, elementK) === true))
        {
          return k;
        }

      }

      k = (k - 1);
    }

    return -1;
  }
   }).lastIndexOf,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
