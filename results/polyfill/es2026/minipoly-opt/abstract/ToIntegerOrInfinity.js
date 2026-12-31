"use strict";

var AO__ToNumber = require("./ToNumber");

module.exports = function _self(argument) {
  var number = AO__ToNumber(argument);
  if ((((number !== number || number === 0) || number === -0)))
  {
    return 0;
  }

  if ((number === Infinity))
  {
    return Infinity;
  }

  if ((number === -Infinity))
  {
    return -Infinity;
  }

  return Math.trunc(number);
}
