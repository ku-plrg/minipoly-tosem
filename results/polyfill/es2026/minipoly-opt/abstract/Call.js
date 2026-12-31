"use strict";

var AO__IsCallable = require("./manual/IsCallable");
var IN__M_Call = require("../internal/M_Call");

module.exports = function _self(F, V) {
  var argumentsListIsPresent = arguments.length > 2;
  var argumentsList = arguments.length > 2 ? arguments[2] : undefined;
  if (!(argumentsListIsPresent))
  {
    argumentsList = [];
  }

  if ((AO__IsCallable(F) === false))
  {
    throw new TypeError;
  }

  return IN__M_Call(F, V, argumentsList);
}
