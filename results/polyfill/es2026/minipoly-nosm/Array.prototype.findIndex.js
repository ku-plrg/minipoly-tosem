"use strict";

var AO__FindViaPredicate = require("./abstract/manual/FindViaPredicate");
var AO__LengthOfArrayLike = require("./abstract/LengthOfArrayLike");
var AO__ToObject = require("./abstract/manual/ToObject");
var ENUM__ascending = require("./internal/Enum")("ascending");

if (!Array.prototype.findIndex) {
  Object.defineProperty(Array.prototype, "findIndex", {
    value: ({ findIndex(predicate) {
    var thisArg = arguments.length > 1 ? arguments[1] : undefined;
    var O = AO__ToObject(this);
    var len = AO__LengthOfArrayLike(O);
    var findRec = AO__FindViaPredicate(O, len, ENUM__ascending, predicate, thisArg);
    return findRec["Index"];
  }
   }).findIndex,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
