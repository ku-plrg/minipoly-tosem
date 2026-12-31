"use strict";

var AO__ArraySpeciesCreate = require("./abstract/manual/ArraySpeciesCreate");
var AO__Call = require("./abstract/Call");
var AO__CreateDataPropertyOrThrow = require("./abstract/CreateDataPropertyOrThrow");
var AO__Get = require("./abstract/Get");
var AO__HasProperty = require("./abstract/HasProperty");
var AO__IsCallable = require("./abstract/manual/IsCallable");
var AO__ToBoolean = require("./abstract/manual/ToBoolean");
var AO__ToObject = require("./abstract/manual/ToObject");
var AO__ToString = require("./abstract/manual/ToString");
var IN__LengthOfArrayLike = require("./internal/LengthOfArrayLike");

if (!Array.prototype.filter) {
  Object.defineProperty(Array.prototype, "filter", {
    value: ({ filter(callback) {
    var thisArg = arguments.length > 1 ? arguments[1] : undefined;
    var O = AO__ToObject(this);
    var len = IN__LengthOfArrayLike(O);
    if ((AO__IsCallable(callback) === false))
    {
      throw new TypeError;
    }

    var A = AO__ArraySpeciesCreate(O, 0);
    var k = 0;
    var to = 0;
    while ((k < len))
    {
      var Pk = AO__ToString(k);
      var kPresent = AO__HasProperty(O, Pk);
      if ((kPresent === true))
      {
        var kValue = AO__Get(O, Pk);
        var selected = AO__ToBoolean(AO__Call(callback, thisArg, [kValue, k, O]));
        if ((selected === true))
        {
          AO__CreateDataPropertyOrThrow(A, AO__ToString(to), kValue);
          to = (to + 1);
        }

      }

      k = (k + 1);
    }

    return A;
  }
   }).filter,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
