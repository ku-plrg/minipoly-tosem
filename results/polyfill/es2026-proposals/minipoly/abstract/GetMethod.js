"use strict";

var AO__GetV = require("./GetV");
var AO__IsCallable = require("./manual/IsCallable");

module.exports = function _self(V, P) {
  var func = AO__GetV(V, P);
  if (((func === undefined || func === null)))
  {
    return undefined;
  }

  if ((AO__IsCallable(func) === false))
  {
    throw new TypeError;
  }

  return func;
}
