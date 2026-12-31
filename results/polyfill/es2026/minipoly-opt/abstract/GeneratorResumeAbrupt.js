"use strict";

var AO__CreateIteratorResultObject = require("./CreateIteratorResultObject");
var AO__GeneratorValidate = require("./GeneratorValidate");
var ENUM__completed = require("../internal/Enum")("completed");
var ENUM__executing = require("../internal/Enum")("executing");
var ENUM__return = require("../internal/Enum")("return");
var ENUM__suspended_start = require("../internal/Enum")("suspended-start");
var ENUM__throw = require("../internal/Enum")("throw");
var IN__Context = require("../internal/Context");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(generator, abruptCompletion_flag, abruptCompletion, generatorBrand) {
  var _slots_generator = IN__SlotsOf(generator, true);
  var state = AO__GeneratorValidate(generator, generatorBrand);
  if ((state === ENUM__suspended_start))
  {
    _slots_generator["GeneratorState"] = ENUM__completed;
    state = ENUM__completed;
  }

  if ((state === ENUM__completed))
  {
    if ((abruptCompletion_flag === ENUM__return))
    {
      return AO__CreateIteratorResultObject(abruptCompletion, true);
    }

    if ((abruptCompletion_flag === ENUM__throw))
    {
      throw abruptCompletion;
    }
    else
    {
      return abruptCompletion;
    }

  }

  var genContext = _slots_generator["GeneratorContext"];
  var methodContext = IN__Context.running();
  _slots_generator["GeneratorState"] = ENUM__executing;
  IN__Context.push(genContext);
  var result = IN__Context.resume(genContext, abruptCompletion_flag, abruptCompletion);
  return result;
}
