"use strict";

var AO__Await = require("./Await");
var AO__Call = require("./Call");
var AO__GetMethod = require("./GetMethod");
var AO__IsObject = require("./manual/IsObject");
var ENUM__normal = require("../internal/Enum")("normal");
var ENUM__return = require("../internal/Enum")("return");
var ENUM__throw = require("../internal/Enum")("throw");

module.exports = function _self(iteratorRecord, completion_flag, completion) {
  return (() => {
var _pc = 0;
var iterator, innerResult, innerResult_flag, return_var, _paused;
return (_resumeType, _resumeValue) => {
  while (true)
  {
    switch (_pc)
    {
      case 0:
        iterator = iteratorRecord["Iterator"];
        try
        {
          innerResult = AO__GetMethod(iterator, "return");
          innerResult_flag = ENUM__normal;
        }
        catch(_innerResult_err)
        {
          innerResult = _innerResult_err;
          innerResult_flag = ENUM__throw;
        }

        if (!((innerResult_flag === ENUM__normal))) { _pc = 3; continue; }
        return_var = innerResult;
        if ((return_var === undefined))
        {
          if ((completion_flag === ENUM__throw))
          {
            throw completion;
          }
          else
          {
            return { suspended: false, value: completion, ret: (completion_flag === ENUM__return) };
          }

        }

        try
        {
          innerResult = AO__Call(return_var, iterator);
          innerResult_flag = ENUM__normal;
        }
        catch(_innerResult_err)
        {
          innerResult = _innerResult_err;
          innerResult_flag = ENUM__throw;
        }

        if (!((innerResult_flag === ENUM__normal))) { _pc = 2; continue; }
        try { _paused = AO__Await(innerResult); } catch (_e) { _resumeType = ENUM__throw; _resumeValue = _e; _pc = 1; continue; }
        _pc = 1;
        return { suspended: true, value: _paused };

      case 1:
        innerResult = _resumeValue;
        innerResult_flag = _resumeType;

      case 2:

      case 3:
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

        return { suspended: false, value: completion, ret: (completion_flag === ENUM__return) };

      default:
        throw new Error("minipoly: unreachable state " + _pc);

    }
  }

}
;})();
}
