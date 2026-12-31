"use strict";

var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(arrayBuffer) {
  if ((IN__SlotsOf(arrayBuffer)["ArrayBufferData"] === null))
  {
    return true;
  }

  return false;
}
