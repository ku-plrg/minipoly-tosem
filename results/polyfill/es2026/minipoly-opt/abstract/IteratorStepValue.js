"use strict";

var AO__IteratorStep = require("./IteratorStep");
var AO__IteratorValue = require("./IteratorValue");
var ENUM__done = require("../internal/Enum")("done");
var ENUM__normal = require("../internal/Enum")("normal");
var ENUM__throw = require("../internal/Enum")("throw");

module.exports = function _self(iteratorRecord) {
  var result = AO__IteratorStep(iteratorRecord);
  if ((result === ENUM__done))
  {
    return ENUM__done;
  }

  try
  {
    var value = AO__IteratorValue(result);
    var value_flag = ENUM__normal;
  }
  catch(_value_err)
  {
    value = _value_err;
    var value_flag = ENUM__throw;
  }

  if ((value_flag === ENUM__throw))
  {
    iteratorRecord["Done"] = true;
  }

  if ((value_flag === ENUM__throw))
  {
    throw value;
  }
  else
  {
    return value;
  }

}
