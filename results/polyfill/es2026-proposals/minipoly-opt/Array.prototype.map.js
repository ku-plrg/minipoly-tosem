"use strict";

var AO__ArraySpeciesCreate = require("./abstract/manual/ArraySpeciesCreate");
var AO__Call = require("./abstract/Call");
var AO__CreateDataPropertyOrThrow = require("./abstract/CreateDataPropertyOrThrow");
var AO__Get = require("./abstract/Get");
var AO__HasProperty = require("./abstract/HasProperty");
var AO__IsCallable = require("./abstract/manual/IsCallable");
var AO__ToObject = require("./abstract/manual/ToObject");
var AO__ToString = require("./abstract/manual/ToString");
var IN__LengthOfArrayLike = require("./internal/LengthOfArrayLike");

if (!Array.prototype.map) {
  Object.defineProperty(Array.prototype, "map", {
    value: ({ map(callback) {
    var thisArg = arguments.length > 1 ? arguments[1] : undefined;
    var O = AO__ToObject(this);
    var len = IN__LengthOfArrayLike(O);
    if ((AO__IsCallable(callback) === false))
    {
      throw new TypeError;
    }

    var A = AO__ArraySpeciesCreate(O, len);
    var k = 0;
    while ((k < len))
    {
      var Pk = AO__ToString(k);
      var kPresent = AO__HasProperty(O, Pk);
      if ((kPresent === true))
      {
        var kValue = AO__Get(O, Pk);
        var mappedValue = AO__Call(callback, thisArg, [kValue, k, O]);
        AO__CreateDataPropertyOrThrow(A, Pk, mappedValue);
      }

      k = (k + 1);
    }

    return A;
  }
   }).map,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
