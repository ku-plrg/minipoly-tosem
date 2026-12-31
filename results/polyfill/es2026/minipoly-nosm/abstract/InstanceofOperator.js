"use strict";

var AO__Call = require("./Call");
var AO__GetMethod = require("./GetMethod");
var AO__IsCallable = require("./manual/IsCallable");
var AO__IsObject = require("./manual/IsObject");
var AO__OrdinaryHasInstance = require("./OrdinaryHasInstance");
var AO__ToBoolean = require("./manual/ToBoolean");
var SYMBOL__hasInstance = require("../internal/WellKnownSymbol")("hasInstance");

module.exports = function _self(V, target) {
  if (!(AO__IsObject(target)))
  {
    throw new TypeError;
  }

  var instOfHandler = AO__GetMethod(target, SYMBOL__hasInstance);
  if (!(instOfHandler === undefined))
  {
    return AO__ToBoolean(AO__Call(instOfHandler, target, [V]));
  }

  if ((AO__IsCallable(target) === false))
  {
    throw new TypeError;
  }

  return AO__OrdinaryHasInstance(target, V);
}
