"use strict";

var ENUM__async = require("../internal/Enum")("async");
var ENUM__non_generator = require("../internal/Enum")("non-generator");
var ENUM__sync = require("../internal/Enum")("sync");
var IN__Context = require("../internal/Context");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self() {
  var genContext = IN__Context.running();
  if (!(("Generator" in genContext)))
  {
    return ENUM__non_generator;
  }

  var generator = genContext["Generator"];
  if (("AsyncGeneratorState" in IN__SlotsOf(generator, true)))
  {
    return ENUM__async;
  }

  return ENUM__sync;
}
