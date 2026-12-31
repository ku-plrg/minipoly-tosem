"use strict";

var AO__ArrayCreate = require("./abstract/manual/ArrayCreate");
var AO__CreateDataPropertyOrThrow = require("./abstract/CreateDataPropertyOrThrow");
var AO__Get = require("./abstract/Get");
var AO__LengthOfArrayLike = require("./abstract/LengthOfArrayLike");
var AO__ToObject = require("./abstract/manual/ToObject");
var AO__ToString = require("./abstract/manual/ToString");

if (!Array.prototype.toReversed) {
  Object.defineProperty(Array.prototype, "toReversed", {
    value: ({ toReversed() {
    var O = AO__ToObject(this);
    var len = AO__LengthOfArrayLike(O);
    var A = AO__ArrayCreate(len);
    var k = 0;
    while ((k < len))
    {
      var from = AO__ToString(((len - k) - 1));
      var Pk = AO__ToString(k);
      var fromValue = AO__Get(O, from);
      AO__CreateDataPropertyOrThrow(A, Pk, fromValue);
      k = (k + 1);
    }

    return A;
  }
   }).toReversed,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
