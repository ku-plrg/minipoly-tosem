"use strict";

var AO__Get = require("./abstract/Get");
var AO__HasProperty = require("./abstract/HasProperty");
var AO__IsStrictlyEqual = require("./abstract/manual/IsStrictlyEqual");
var AO__ToIntegerOrInfinity = require("./abstract/ToIntegerOrInfinity");
var AO__ToObject = require("./abstract/manual/ToObject");
var AO__ToString = require("./abstract/manual/ToString");
var IN__LengthOfArrayLike = require("./internal/LengthOfArrayLike");

if (!Array.prototype.indexOf) {
  Object.defineProperty(Array.prototype, "indexOf", {
    value: ({ indexOf(searchElement) {
    var fromIndex = arguments.length > 1 ? arguments[1] : undefined;
    var O = AO__ToObject(this);
    var len = IN__LengthOfArrayLike(O);
    if ((len === 0))
    {
      return -1;
    }

    var n = AO__ToIntegerOrInfinity(fromIndex);
    if ((n === Infinity))
    {
      return -1;
    }

    if ((n === -Infinity))
    {
      n = 0;
    }

    if ((n >= 0))
    {
      var k = n;
    }
    else
    {
      var k = (len + n);
      if ((k < 0))
      {
        k = 0;
      }

    }

    while ((k < len))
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

      k = (k + 1);
    }

    return -1;
  }
   }).indexOf,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
