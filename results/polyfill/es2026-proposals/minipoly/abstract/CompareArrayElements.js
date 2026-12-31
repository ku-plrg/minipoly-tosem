"use strict";

var AO__Call = require("./Call");
var AO__IsLessThan = require("./IsLessThan");
var AO__ToNumber = require("./ToNumber");
var AO__ToString = require("./manual/ToString");

module.exports = function _self(x, y, comparator) {
  if (((x === undefined) && (y === undefined)))
  {
    return 0;
  }

  if ((x === undefined))
  {
    return 1;
  }

  if ((y === undefined))
  {
    return -1;
  }

  if (!(comparator === undefined))
  {
    var v = AO__ToNumber(AO__Call(comparator, undefined, [x, y]));
    if ((v !== v))
    {
      return 0;
    }

    return v;
  }

  var xString = AO__ToString(x);
  var yString = AO__ToString(y);
  var xSmaller = AO__IsLessThan(xString, yString, true);
  if ((xSmaller === true))
  {
    return -1;
  }

  var ySmaller = AO__IsLessThan(yString, xString, true);
  if ((ySmaller === true))
  {
    return 1;
  }

  return 0;
}
