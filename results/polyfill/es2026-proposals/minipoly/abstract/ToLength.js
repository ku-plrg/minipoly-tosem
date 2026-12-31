"use strict";

var AO__ToIntegerOrInfinity = require("./ToIntegerOrInfinity");

module.exports = function _self(argument) {
  var len = AO__ToIntegerOrInfinity(argument);
  if ((len <= 0))
  {
    return 0;
  }

  return Math.min(len, (Math.pow(2, 53) - 1));
}
