"use strict";

var AO__Call = require("./abstract/Call");
var AO__Get = require("./abstract/Get");
var AO__HasProperty = require("./abstract/HasProperty");
var AO__IsCallable = require("./abstract/manual/IsCallable");
var AO__LengthOfArrayLike = require("./abstract/LengthOfArrayLike");
var AO__ToObject = require("./abstract/manual/ToObject");
var AO__ToString = require("./abstract/manual/ToString");

if (!Array.prototype.reduceRight) {
  Object.defineProperty(Array.prototype, "reduceRight", {
    value: ({ reduceRight(callback) {
    var initialValueIsPresent = arguments.length > 1;
    var initialValue = arguments.length > 1 ? arguments[1] : undefined;
    var O = AO__ToObject(this);
    var len = AO__LengthOfArrayLike(O);
    if ((AO__IsCallable(callback) === false))
    {
      throw new TypeError;
    }

    if (((len === 0) && !(initialValueIsPresent)))
    {
      throw new TypeError;
    }

    var k = (len - 1);
    var accumulator = undefined;
    if ((initialValueIsPresent))
    {
      accumulator = initialValue;
    }
    else
    {
      var kPresent = false;
      while (((kPresent === false) && (k >= 0)))
      {
        var Pk = AO__ToString(k);
        kPresent = AO__HasProperty(O, Pk);
        if ((kPresent === true))
        {
          accumulator = AO__Get(O, Pk);
        }

        k = (k - 1);
      }

      if ((kPresent === false))
      {
        throw new TypeError;
      }

    }

    while ((k >= 0))
    {
      var Pk = AO__ToString(k);
      var kPresent = AO__HasProperty(O, Pk);
      if ((kPresent === true))
      {
        var kValue = AO__Get(O, Pk);
        accumulator = AO__Call(callback, undefined, [accumulator, kValue, k, O]);
      }

      k = (k - 1);
    }

    return accumulator;
  }
   }).reduceRight,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
