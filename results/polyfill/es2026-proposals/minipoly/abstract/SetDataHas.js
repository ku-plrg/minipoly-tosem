"use strict";

var AO__SetDataIndex = require("./SetDataIndex");
var ENUM__not_found = require("../internal/Enum")("not-found");

module.exports = function _self(setData, value) {
  if ((AO__SetDataIndex(setData, value) === ENUM__not_found))
  {
    return false;
  }

  return true;
}
