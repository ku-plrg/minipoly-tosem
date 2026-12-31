"use strict";

var AO__DeletePropertyOrThrow = require("./abstract/DeletePropertyOrThrow");
var AO__Get = require("./abstract/Get");
var AO__HasProperty = require("./abstract/HasProperty");
var AO__Set = require("./abstract/Set");
var AO__ToIntegerOrInfinity = require("./abstract/ToIntegerOrInfinity");
var AO__ToObject = require("./abstract/manual/ToObject");
var AO__ToString = require("./abstract/manual/ToString");
var IN__LengthOfArrayLike = require("./internal/LengthOfArrayLike");

if (!Array.prototype.copyWithin) {
  Object.defineProperty(Array.prototype, "copyWithin", {
    value: ({ copyWithin(target, start) {
    var end = arguments.length > 2 ? arguments[2] : undefined;
    var O = AO__ToObject(this);
    var len = IN__LengthOfArrayLike(O);
    var relativeTarget = AO__ToIntegerOrInfinity(target);
    if ((relativeTarget === -Infinity))
    {
      var to = 0;
    }
    else
    {
      if ((relativeTarget < 0))
      {
        var to = Math.max((len + relativeTarget), 0);
      }
      else
      {
        var to = Math.min(relativeTarget, len);
      }

    }

    var relativeStart = AO__ToIntegerOrInfinity(start);
    if ((relativeStart === -Infinity))
    {
      var from = 0;
    }
    else
    {
      if ((relativeStart < 0))
      {
        var from = Math.max((len + relativeStart), 0);
      }
      else
      {
        var from = Math.min(relativeStart, len);
      }

    }

    if ((end === undefined))
    {
      var relativeEnd = len;
    }
    else
    {
      var relativeEnd = AO__ToIntegerOrInfinity(end);
    }

    if ((relativeEnd === -Infinity))
    {
      var final = 0;
    }
    else
    {
      if ((relativeEnd < 0))
      {
        var final = Math.max((len + relativeEnd), 0);
      }
      else
      {
        var final = Math.min(relativeEnd, len);
      }

    }

    var count = Math.min((final - from), (len - to));
    if (((from < to) && (to < (from + count))))
    {
      var direction = -(1);
      from = ((from + count) - 1);
      to = ((to + count) - 1);
    }
    else
    {
      var direction = 1;
    }

    while ((count > 0))
    {
      var fromKey = AO__ToString(from);
      var toKey = AO__ToString(to);
      var fromPresent = AO__HasProperty(O, fromKey);
      if ((fromPresent === true))
      {
        var fromValue = AO__Get(O, fromKey);
        AO__Set(O, toKey, fromValue, true);
      }
      else
      {
        AO__DeletePropertyOrThrow(O, toKey);
      }

      from = (from + direction);
      to = (to + direction);
      count = (count - 1);
    }

    return O;
  }
   }).copyWithin,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
