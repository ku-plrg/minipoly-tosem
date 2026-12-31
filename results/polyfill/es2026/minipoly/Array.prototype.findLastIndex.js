"use strict";

var AO__FindViaPredicate = require("./abstract/manual/FindViaPredicate");
var AO__LengthOfArrayLike = require("./abstract/LengthOfArrayLike");
var AO__ToObject = require("./abstract/manual/ToObject");
var ENUM__descending = require("./internal/Enum")("descending");

if (!Array.prototype.findLastIndex) {
  Object.defineProperty(Array.prototype, "findLastIndex", {
    value: ({ findLastIndex(predicate) {
    var thisArg = arguments.length > 1 ? arguments[1] : undefined;
    var O = AO__ToObject(this);
    var len = AO__LengthOfArrayLike(O);
    var findRec = AO__FindViaPredicate(O, len, ENUM__descending, predicate, thisArg);
    return findRec["Index"];
  }
   }).findLastIndex,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
