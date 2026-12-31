"use strict";

var ENUM__executing = require("../internal/Enum")("executing");
var IN__SlotsOf = require("../internal/SlotsOf");
var IN__ThrowTypeError = require("../internal/ThrowTypeError");

module.exports = function _self(generator, generatorBrand) {
  var _slots_generator = IN__SlotsOf(generator, true);
  ("GeneratorState" in _slots_generator || IN__ThrowTypeError());
  ("GeneratorBrand" in _slots_generator || IN__ThrowTypeError());
  if (!(_slots_generator["GeneratorBrand"] === generatorBrand))
  {
    throw new TypeError;
  }

  var state = _slots_generator["GeneratorState"];
  if ((state === ENUM__executing))
  {
    throw new TypeError;
  }

  return state;
}
