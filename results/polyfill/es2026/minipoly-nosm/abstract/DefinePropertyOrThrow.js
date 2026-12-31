"use strict";

var ENUM__unused = require("../internal/Enum")("unused");
var IN__M_DefineOwnProperty = require("../internal/M_DefineOwnProperty");

module.exports = function _self(O, P, desc) {
  var success = IN__M_DefineOwnProperty(O, P, desc);
  if ((success === false))
  {
    throw new TypeError;
  }

  return ENUM__unused;
}
