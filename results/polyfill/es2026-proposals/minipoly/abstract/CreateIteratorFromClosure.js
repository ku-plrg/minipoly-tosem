"use strict";

var AO__GeneratorStart = require("./GeneratorStart");
var AO__OrdinaryObjectCreate = require("./manual/OrdinaryObjectCreate");
var ENUM__suspended_start = require("../internal/Enum")("suspended-start");
var IN__Context = require("../internal/Context");
var IN__Global = require("../internal/Global");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(closure, generatorBrand, generatorPrototype) {
  var extraSlotsIsPresent = arguments.length > 3;
  var extraSlots = arguments.length > 3 ? arguments[3] : undefined;
  if (!(extraSlotsIsPresent))
  {
    extraSlots = [];
  }

  var internalSlotsList = [].concat(extraSlots, ["GeneratorState", "GeneratorContext", "GeneratorBrand"]);
  var generator = AO__OrdinaryObjectCreate(generatorPrototype, internalSlotsList);
  IN__SlotsOf(generator)["GeneratorBrand"] = generatorBrand;
  IN__SlotsOf(generator)["GeneratorState"] = ENUM__suspended_start;
  var callerContext = IN__Context.running();
  var calleeContext = {};
  calleeContext["Function"] = null;
  calleeContext["Realm"] = IN__Global;
  calleeContext["ScriptOrModule"] = callerContext["ScriptOrModule"];
  if (!((callerContext !== IN__Context.running())))
  {
  }

  IN__Context.push(calleeContext);
  AO__GeneratorStart(generator, closure);
  IN__Context.pop();
  return generator;
}
