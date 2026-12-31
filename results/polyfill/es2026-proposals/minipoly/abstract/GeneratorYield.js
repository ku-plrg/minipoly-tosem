"use strict";

var ENUM__suspended_yield = require("../internal/Enum")("suspended-yield");
var IN__Context = require("../internal/Context");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(iteratorResult) {
  var genContext = IN__Context.running();
  var generator = genContext["Generator"];
  IN__SlotsOf(generator)["GeneratorState"] = ENUM__suspended_yield;
  IN__Context.pop();
  var callerContext = IN__Context.running();
  return iteratorResult;
}
