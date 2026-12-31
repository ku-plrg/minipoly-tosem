"use strict";

var AO__Get = require("./abstract/Get");
var AO__ToObject = require("./abstract/manual/ToObject");
var AO__ToString = require("./abstract/manual/ToString");
var IN__LengthOfArrayLike = require("./internal/LengthOfArrayLike");

if (!String.raw) {
  Object.defineProperty(String, "raw", {
    value: ({ raw(template, ...substitutions) {
    var substitutionCount = substitutions.length;
    var cooked = AO__ToObject(template);
    var literals = AO__ToObject(AO__Get(cooked, "raw"));
    var literalCount = IN__LengthOfArrayLike(literals);
    if ((literalCount <= 0))
    {
      return "";
    }

    var R = "";
    var nextIndex = 0;
    while (true)
    {
      var nextLiteralVal = AO__Get(literals, AO__ToString(nextIndex));
      var nextLiteral = AO__ToString(nextLiteralVal);
      R = (R + nextLiteral);
      if (((nextIndex + 1) === literalCount))
      {
        return R;
      }

      if ((nextIndex < substitutionCount))
      {
        var nextSubVal = substitutions[nextIndex];
        var nextSub = AO__ToString(nextSubVal);
        R = (R + nextSub);
      }

      nextIndex = (nextIndex + 1);
    }

  }
   }).raw,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
