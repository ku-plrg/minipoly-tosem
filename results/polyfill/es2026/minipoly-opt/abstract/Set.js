"use strict";

var ENUM__unused = require("../internal/Enum")("unused");
var IN__M_Set = require("../internal/M_Set");

module.exports = function _self(O, P, V, Throw) {
  var success = IN__M_Set(O, P, V, O);
  if (((success === false) && (Throw === true)))
  {
    throw new TypeError;
  }

  return ENUM__unused;
}
