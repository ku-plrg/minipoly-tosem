"use strict";

var AO__ArraySpeciesCreate = require("./abstract/manual/ArraySpeciesCreate");
var AO__FlattenIntoArray = require("./abstract/FlattenIntoArray");
var AO__LengthOfArrayLike = require("./abstract/LengthOfArrayLike");
var AO__ToIntegerOrInfinity = require("./abstract/ToIntegerOrInfinity");
var AO__ToObject = require("./abstract/manual/ToObject");

if (!Array.prototype.flat) {
  Object.defineProperty(Array.prototype, "flat", {
    value: ({ flat() {
    var depth = arguments.length > 0 ? arguments[0] : undefined;
    var O = AO__ToObject(this);
    var sourceLen = AO__LengthOfArrayLike(O);
    var depthNum = 1;
    if (!(depth === undefined))
    {
      depthNum = AO__ToIntegerOrInfinity(depth);
      if ((depthNum < 0))
      {
        depthNum = 0;
      }

    }

    var A = AO__ArraySpeciesCreate(O, 0);
    AO__FlattenIntoArray(A, O, sourceLen, 0, depthNum);
    return A;
  }
   }).flat,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
