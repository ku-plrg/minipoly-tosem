"use strict";

var AO__Call = require("./Call");
var ENUM__normal = require("../internal/Enum")("normal");
var ENUM__return = require("../internal/Enum")("return");
var ENUM__throw = require("../internal/Enum")("throw");
var ENUM__unused = require("../internal/Enum")("unused");
var IN__Context = require("../internal/Context");

module.exports = function _self(promiseCapability, asyncBody, asyncContext) {
  var runningContext = IN__Context.running();
  var closure = (() => {
var _pc = 0;
var acAsyncContext, result, result_flag, _sub, _subResult;
var _self = function (_resumeType, _resumeValue) {
  while (true)
  {
    switch (_pc)
    {
      case 0:
        acAsyncContext = IN__Context.running();
        _sub = asyncBody;
        _resumeType = ENUM__normal; _resumeValue = undefined;

      case 1:
        try { _subResult = _sub(_resumeType, _resumeValue); if (_subResult.suspended) { _pc = 1; return _subResult; } result = _subResult.value; result_flag = _subResult.ret ? ENUM__return : ENUM__normal; } catch (_e) { result = _e; result_flag = ENUM__throw; }
        IN__Context.pop();
        if ((result_flag === ENUM__normal))
        {
          AO__Call(promiseCapability["Resolve"], undefined, [undefined]);
        }
        else
        {
          if ((result_flag === ENUM__return))
          {
            AO__Call(promiseCapability["Resolve"], undefined, [result]);
          }
          else
          {
            AO__Call(promiseCapability["Reject"], undefined, [result]);
          }

        }

        return { suspended: false, value: ENUM__unused };

      default:
        throw new Error("minipoly: unreachable state " + _pc);

    }
  }

}
; return _self;})();
  IN__Context.setState(asyncContext, closure);
  IN__Context.push(asyncContext);
  var result = IN__Context.resume(asyncContext);
  return ENUM__unused;
}
