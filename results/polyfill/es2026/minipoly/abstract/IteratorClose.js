"use strict";

var AO__Call = require("./Call");
var AO__GetMethod = require("./GetMethod");
var AO__IsObject = require("./manual/IsObject");
var ENUM__normal = require("../internal/Enum")("normal");
var ENUM__return = require("../internal/Enum")("return");
var ENUM__throw = require("../internal/Enum")("throw");
var IN__ReturnCompletion = require("../internal/ReturnCompletion");

module.exports = function _self(iteratorRecord, completion_flag, completion) {
  var iterator = iteratorRecord["Iterator"];
  try
  {
    var innerResult = AO__GetMethod(iterator, "return");
    var innerResult_flag = ENUM__normal;
  }
  catch(_innerResult_err)
  {
    innerResult = _innerResult_err;
    var innerResult_flag = ENUM__throw;
  }

  if ((innerResult_flag === ENUM__normal))
  {
    var return_var = innerResult;
    if ((return_var === undefined))
    {
      if ((completion_flag === ENUM__throw))
      {
        throw completion;
      }
      else
      {
        return ((completion_flag === ENUM__return)) ? IN__ReturnCompletion(completion) : completion;
      }

    }

    try
    {
      innerResult = AO__Call(return_var, iterator);
      var innerResult_flag = ENUM__normal;
    }
    catch(_innerResult_err)
    {
      innerResult = _innerResult_err;
      var innerResult_flag = ENUM__throw;
    }

  }

  if ((completion_flag === ENUM__throw))
  {
    throw completion;
  }

  if ((innerResult_flag === ENUM__throw))
  {
    throw innerResult;
  }

  if (!(AO__IsObject(innerResult)))
  {
    throw new TypeError;
  }

  return ((completion_flag === ENUM__return)) ? IN__ReturnCompletion(completion) : completion;
}
