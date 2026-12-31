"use strict";

var ENUM__unused = require("../internal/Enum")("unused");
var IN__M_Delete = require("../internal/M_Delete");

module.exports = function _self(O, P) {
  var success = IN__M_Delete(O, P);
  if ((success === false))
  {
    throw new TypeError;
  }

  return ENUM__unused;
}
