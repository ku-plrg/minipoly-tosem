"use strict";

var AO__ArrayCreate = require("./abstract/manual/ArrayCreate");
var AO__Construct = require("./abstract/Construct");
var AO__CreateDataPropertyOrThrow = require("./abstract/CreateDataPropertyOrThrow");
var AO__IsConstructor = require("./abstract/manual/IsConstructor");
var AO__Set = require("./abstract/Set");
var AO__ToString = require("./abstract/manual/ToString");

if (!Array.of) {
  Object.defineProperty(Array, "of", {
    value: ({ of(...items) {
    var len = items.length;
    var lenNumber = len;
    var C = this;
    if ((AO__IsConstructor(C) === true))
    {
      var A = AO__Construct(C, [lenNumber]);
    }
    else
    {
      var A = AO__ArrayCreate(len);
    }

    var k = 0;
    while ((k < len))
    {
      var kValue = items[k];
      var Pk = AO__ToString(k);
      AO__CreateDataPropertyOrThrow(A, Pk, kValue);
      k = (k + 1);
    }

    AO__Set(A, "length", lenNumber, true);
    return A;
  }
   }).of,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
