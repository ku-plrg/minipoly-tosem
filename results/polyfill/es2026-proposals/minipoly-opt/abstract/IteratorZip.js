"use strict";

var AO__CreateIteratorFromClosure = require("./CreateIteratorFromClosure");
var AO__IteratorCloseAll = require("./IteratorCloseAll");
var AO__IteratorStep = require("./IteratorStep");
var AO__IteratorStepValue = require("./IteratorStepValue");
var AO__Yield = require("./Yield");
var ENUM__done = require("../internal/Enum")("done");
var ENUM__normal = require("../internal/Enum")("normal");
var ENUM__return = require("../internal/Enum")("return");
var ENUM__throw = require("../internal/Enum")("throw");
var IN__Append = require("../internal/Append");
var IN__IteratorHelperPrototype = require("../internal/IteratorHelperPrototype");
var IN__ReturnCompletion = require("../internal/ReturnCompletion");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(iters, mode, padding, finishResults) {
  var iterCount = iters.length;
  var openIters = iters.slice();
  var closure = (() => {
var _pc = 0;
var results, i, iter, result, result_flag, k, open, open_flag, completion, completion_flag, _sub, _subResult;
var _self = function (_resumeType, _resumeValue) {
  while (true)
  {
    switch (_pc)
    {
      case 0:
        if ((iterCount === 0))
        {
          return { suspended: false, value: undefined, ret: true };
        }


      case 1:
        results = [];
        for (var i = 0; i <iterCount; i++)
        {
          iter = iters[i];
          if ((iter === null))
          {
            result = padding[i];
          }
          else
          {
            try
            {
              result = AO__IteratorStepValue(iter);
              result_flag = ENUM__normal;
            }
            catch(_result_err)
            {
              result = _result_err;
              result_flag = ENUM__throw;
            }

            if ((result_flag !== ENUM__normal))
            {
              openIters.splice(openIters.indexOf(iter), 1)
              var _x0 = AO__IteratorCloseAll(openIters, result_flag, result);
              if (_x0 instanceof IN__ReturnCompletion) return { suspended: false, value: _x0.value, ret: true }; return { suspended: false, value: _x0 };
            }

            result = result;
            if ((result === ENUM__done))
            {
              openIters.splice(openIters.indexOf(iter), 1)
              if ((mode === "shortest"))
              {
                var _x1 = AO__IteratorCloseAll(openIters, ENUM__return, undefined);
                if (_x1 instanceof IN__ReturnCompletion) return { suspended: false, value: _x1.value, ret: true }; return { suspended: false, value: _x1 };
              }
              else
              {
                if ((mode === "strict"))
                {
                  if ((i !== 0))
                  {
                    var _x2 = AO__IteratorCloseAll(openIters, ENUM__throw, new TypeError());
                    if (_x2 instanceof IN__ReturnCompletion) return { suspended: false, value: _x2.value, ret: true }; return { suspended: false, value: _x2 };
                  }

                  for (var k = 1; k <iterCount; k++)
                  {
                    try
                    {
                      open = AO__IteratorStep(iters[k]);
                      open_flag = ENUM__normal;
                    }
                    catch(_open_err)
                    {
                      open = _open_err;
                      open_flag = ENUM__throw;
                    }

                    if ((open_flag !== ENUM__normal))
                    {
                      openIters.splice(openIters.indexOf(iters[k]), 1)
                      var _x3 = AO__IteratorCloseAll(openIters, open_flag, open);
                      if (_x3 instanceof IN__ReturnCompletion) return { suspended: false, value: _x3.value, ret: true }; return { suspended: false, value: _x3 };
                    }

                    open = open;
                    if ((open === ENUM__done))
                    {
                      openIters.splice(openIters.indexOf(iters[k]), 1)
                    }
                    else
                    {
                      var _x4 = AO__IteratorCloseAll(openIters, ENUM__throw, new TypeError());
                      if (_x4 instanceof IN__ReturnCompletion) return { suspended: false, value: _x4.value, ret: true }; return { suspended: false, value: _x4 };
                    }

                  }

                  return { suspended: false, value: undefined, ret: true };
                }
                else
                {
                  if (((openIters.length === 0)))
                  {
                    return { suspended: false, value: undefined, ret: true };
                  }

                  iters[i] = null;
                  result = padding[i];
                }

              }

            }

          }

          IN__Append(results, result)
        }

        results = finishResults(results);
        _sub = AO__Yield(results);
        _resumeType = ENUM__normal; _resumeValue = undefined;

      case 2:
        try { _subResult = _sub(_resumeType, _resumeValue); if (_subResult.suspended) { _pc = 2; return _subResult; } completion = _subResult.value; completion_flag = _subResult.ret ? ENUM__return : ENUM__normal; } catch (_e) { completion = _e; completion_flag = ENUM__throw; }
        if ((completion_flag !== ENUM__normal))
        {
          var _x5 = AO__IteratorCloseAll(openIters, completion_flag, completion);
          if (_x5 instanceof IN__ReturnCompletion) return { suspended: false, value: _x5.value, ret: true }; return { suspended: false, value: _x5 };
        }

        completion = completion;
        _pc = 1; continue;

      case 3:
        return { suspended: false, value: undefined };

      default:
        throw new Error("minipoly: unreachable state " + _pc);

    }
  }

}
; return _self;})();
  var gen = AO__CreateIteratorFromClosure(closure, "Iterator Helper", IN__IteratorHelperPrototype, ["UnderlyingIterators"]);
  IN__SlotsOf(gen)["UnderlyingIterators"] = openIters;
  return gen;
}
