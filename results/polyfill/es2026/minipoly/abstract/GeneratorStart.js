"use strict";

var AO__CreateIteratorResultObject = require("./CreateIteratorResultObject");
var ENUM__completed = require("../internal/Enum")("completed");
var ENUM__normal = require("../internal/Enum")("normal");
var ENUM__return = require("../internal/Enum")("return");
var ENUM__throw = require("../internal/Enum")("throw");
var ENUM__unused = require("../internal/Enum")("unused");
var IN__Context = require("../internal/Context");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(generator, generatorBody) {
  var genContext = IN__Context.running();
  genContext["Generator"] = generator;
  var closure = (() => {
var _pc = 0;
var acGenContext, acGenerator, result, result_flag, resultValue, _sub, _subResult;
var _self = function (_resumeType, _resumeValue) {
  while (true)
  {
    switch (_pc)
    {
      case 0:
        acGenContext = IN__Context.running();
        acGenerator = acGenContext["Generator"];
        _sub = generatorBody;
        _resumeType = ENUM__normal; _resumeValue = undefined;

      case 1:
        try { _subResult = _sub(_resumeType, _resumeValue); if (_subResult.suspended) { _pc = 1; return _subResult; } result = _subResult.value; result_flag = _subResult.ret ? ENUM__return : ENUM__normal; } catch (_e) { result = _e; result_flag = ENUM__throw; }
        IN__Context.pop();
        IN__SlotsOf(acGenerator)["GeneratorState"] = ENUM__completed;
        if ((result_flag === ENUM__normal))
        {
          resultValue = undefined;
        }
        else
        {
          if ((result_flag === ENUM__return))
          {
            resultValue = result;
          }
          else
          {
            throw result;
          }

        }

        return { suspended: false, value: AO__CreateIteratorResultObject(resultValue, true) };

      default:
        throw new Error("minipoly: unreachable state " + _pc);

    }
  }

}
; return _self;})();
  IN__Context.setState(genContext, closure);
  IN__SlotsOf(generator)["GeneratorContext"] = genContext;
  return ENUM__unused;
}
