"use strict";

var AO__CreateDataProperty = require("./CreateDataProperty");
var ENUM__unused = require("../internal/Enum")("unused");

module.exports = function _self(O, P, V) {
  var success = AO__CreateDataProperty(O, P, V);
  if ((success === false))
  {
    throw new TypeError;
  }

  return ENUM__unused;
}
