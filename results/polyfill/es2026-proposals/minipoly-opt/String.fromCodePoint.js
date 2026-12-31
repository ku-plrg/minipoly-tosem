"use strict";

var AO__ToNumber = require("./abstract/ToNumber");
var AO__UTF16EncodeCodePoint = require("./abstract/manual/UTF16EncodeCodePoint");
var IN__IsIntegralNumber = require("./internal/IsIntegralNumber");

if (!String.fromCodePoint) {
  Object.defineProperty(String, "fromCodePoint", {
    value: ({ fromCodePoint(...codePoints) {
    var result = "";
    for (var _x0 = 0; _x0 < codePoints.length; _x0++)
    {
      var next = codePoints[_x0];
      var nextCP = AO__ToNumber(next);
      if (!(IN__IsIntegralNumber(nextCP)))
      {
        throw new RangeError;
      }

      if (((nextCP < 0) || (nextCP > 0x10FFFF)))
      {
        throw new RangeError;
      }

      result = (result + AO__UTF16EncodeCodePoint(nextCP));
    }

    return result;
  }
   }).fromCodePoint,
    writable: true,
    enumerable: false,
    configurable: true,
  });

  Object.defineProperty(String.fromCodePoint, "length", {
    value: 1,
    writable: false,
    enumerable: false,
    configurable: true,
  });
}
