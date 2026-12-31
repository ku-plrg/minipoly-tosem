"use strict";

var AO__Call = require("./Call");
var AO__GetV = require("./GetV");

module.exports = function _self(V, P) {
  var argumentsListIsPresent = arguments.length > 2;
  var argumentsList = arguments.length > 2 ? arguments[2] : undefined;
  if (!(argumentsListIsPresent))
  {
    argumentsList = [];
  }

  var func = AO__GetV(V, P);
  return AO__Call(func, V, argumentsList);
}
