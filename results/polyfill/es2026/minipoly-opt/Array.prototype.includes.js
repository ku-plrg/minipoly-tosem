"use strict";

var AO__Get = require("./abstract/Get");
var AO__SameValueZero = require("./abstract/manual/SameValueZero");
var AO__ToIntegerOrInfinity = require("./abstract/ToIntegerOrInfinity");
var AO__ToObject = require("./abstract/manual/ToObject");
var AO__ToString = require("./abstract/manual/ToString");
var IN__LengthOfArrayLike = require("./internal/LengthOfArrayLike");

if (!Array.prototype.includes) {
  Object.defineProperty(Array.prototype, "includes", {
    value: ({ includes(searchElement) {
    var fromIndex = arguments.length > 1 ? arguments[1] : undefined;
    var O = AO__ToObject(this);
    var len = IN__LengthOfArrayLike(O);
    if ((len === 0))
    {
      return false;
    }

    var n = AO__ToIntegerOrInfinity(fromIndex);
    if ((n === Infinity))
    {
      return false;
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
      var elementK = AO__Get(O, AO__ToString(k));
      if ((AO__SameValueZero(searchElement, elementK) === true))
      {
        return true;
      }

      k = (k + 1);
    }

    return false;
  }
   }).includes,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
