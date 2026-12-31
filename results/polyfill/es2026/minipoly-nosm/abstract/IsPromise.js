"use strict";

var AO__IsObject = require("./manual/IsObject");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(x) {
  if (!(AO__IsObject(x)))
  {
    return false;
  }

  if ((("PromiseState" in IN__SlotsOf(x, true)) === false))
  {
    return false;
  }

  return true;
}
