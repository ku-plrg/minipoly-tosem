"use strict";

var AO__Call = require("./Call");
var AO__IsObject = require("./manual/IsObject");
var ENUM__normal = require("../internal/Enum")("normal");
var ENUM__throw = require("../internal/Enum")("throw");

module.exports = function _self(iteratorRecord) {
  var valueIsPresent = arguments.length > 1;
  var value = arguments.length > 1 ? arguments[1] : undefined;
  if (!(valueIsPresent))
  {
    try
    {
      var result = AO__Call(iteratorRecord["NextMethod"], iteratorRecord["Iterator"]);
      var result_flag = ENUM__normal;
    }
    catch(_result_err)
    {
      result = _result_err;
      var result_flag = ENUM__throw;
    }

  }
  else
  {
    try
    {
      var result = AO__Call(iteratorRecord["NextMethod"], iteratorRecord["Iterator"], [value]);
      var result_flag = ENUM__normal;
    }
    catch(_result_err)
    {
      result = _result_err;
      var result_flag = ENUM__throw;
    }

  }

  if ((result_flag === ENUM__throw))
  {
    iteratorRecord["Done"] = true;
    throw result;
  }

  result = result;
  if (!(AO__IsObject(result)))
  {
    iteratorRecord["Done"] = true;
    throw new TypeError;
  }

  return result;
}
