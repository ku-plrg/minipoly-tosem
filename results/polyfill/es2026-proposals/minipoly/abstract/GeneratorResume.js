"use strict";

var AO__CreateIteratorResultObject = require("./CreateIteratorResultObject");
var AO__GeneratorValidate = require("./GeneratorValidate");
var ENUM__completed = require("../internal/Enum")("completed");
var ENUM__executing = require("../internal/Enum")("executing");
var ENUM__normal = require("../internal/Enum")("normal");
var IN__Context = require("../internal/Context");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(generator, value, generatorBrand) {
  var _slots_generator = IN__SlotsOf(generator, true);
  var state = AO__GeneratorValidate(generator, generatorBrand);
  if ((state === ENUM__completed))
  {
    return AO__CreateIteratorResultObject(undefined, true);
  }

  var genContext = _slots_generator["GeneratorContext"];
  var methodContext = IN__Context.running();
  _slots_generator["GeneratorState"] = ENUM__executing;
  IN__Context.push(genContext);
  var result = IN__Context.resume(genContext, ENUM__normal, value);
  return result;
}
