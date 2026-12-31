"use strict";

var AO__ArraySpeciesCreate = require("./abstract/manual/ArraySpeciesCreate");
var AO__FlattenIntoArray = require("./abstract/FlattenIntoArray");
var AO__IsCallable = require("./abstract/manual/IsCallable");
var AO__ToObject = require("./abstract/manual/ToObject");
var IN__LengthOfArrayLike = require("./internal/LengthOfArrayLike");

if (!Array.prototype.flatMap) {
  Object.defineProperty(Array.prototype, "flatMap", {
    value: ({ flatMap(mapperFunction) {
    var thisArg = arguments.length > 1 ? arguments[1] : undefined;
    var O = AO__ToObject(this);
    var sourceLen = IN__LengthOfArrayLike(O);
    if ((AO__IsCallable(mapperFunction) === false))
    {
      throw new TypeError;
    }

    var A = AO__ArraySpeciesCreate(O, 0);
    AO__FlattenIntoArray(A, O, sourceLen, 0, 1, mapperFunction, thisArg);
    return A;
  }
   }).flatMap,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
