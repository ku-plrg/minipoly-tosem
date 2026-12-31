"use strict";

var AO__ArrayCreate = require("./abstract/manual/ArrayCreate");
var AO__AsyncFunctionStart = require("./abstract/AsyncFunctionStart");
var AO__AsyncIteratorClose = require("./abstract/AsyncIteratorClose");
var AO__Await = require("./abstract/Await");
var AO__Call = require("./abstract/Call");
var AO__Construct = require("./abstract/Construct");
var AO__CreateAsyncFromSyncIterator = require("./abstract/CreateAsyncFromSyncIterator");
var AO__CreateDataPropertyOrThrow = require("./abstract/CreateDataPropertyOrThrow");
var AO__GetIteratorFromMethod = require("./abstract/GetIteratorFromMethod");
var AO__GetMethod = require("./abstract/GetMethod");
var AO__IsCallable = require("./abstract/manual/IsCallable");
var AO__IsConstructor = require("./abstract/manual/IsConstructor");
var AO__IsObject = require("./abstract/manual/IsObject");
var AO__IteratorComplete = require("./abstract/IteratorComplete");
var AO__IteratorValue = require("./abstract/IteratorValue");
var AO__NewPromiseCapability = require("./abstract/NewPromiseCapability");
var AO__Set = require("./abstract/Set");
var AO__ToObject = require("./abstract/manual/ToObject");
var AO__ToString = require("./abstract/manual/ToString");
var ENUM__normal = require("./internal/Enum")("normal");
var ENUM__throw = require("./internal/Enum")("throw");
var IN__Context = require("./internal/Context");
var IN__GetIndex = require("./internal/GetIndex");
var IN__LengthOfArrayLike = require("./internal/LengthOfArrayLike");
var SYMBOL__asyncIterator = require("./internal/WellKnownSymbol")("asyncIterator");
var SYMBOL__iterator = require("./internal/WellKnownSymbol")("iterator");

if (!Array.fromAsync) {
  Object.defineProperty(Array, "fromAsync", {
    value: ({ fromAsync(items) {
    var mapper = arguments.length > 1 ? arguments[1] : undefined;
    var thisArg = arguments.length > 2 ? arguments[2] : undefined;
    var _body = (() => {
  var _pc = 0;
  var C, mapping, iteratorRecord, usingAsyncIterator, usingSyncIterator, A, k, error, error_flag, Pk, nextResult, done, nextValue, mappedValue, mappedValue_flag, defineStatus, defineStatus_flag, arrayLike, len, kValue, _sub, _subResult, _paused;
  return (_resumeType, _resumeValue) => {
    while (true)
    {
      switch (_pc)
      {
        case 0:
          C = this;
          mapping = false;
          if (!(mapper === undefined))
          {
            if ((AO__IsCallable(mapper) === false))
            {
              throw new TypeError;
            }

            mapping = true;
          }

          iteratorRecord = undefined;
          usingAsyncIterator = AO__GetMethod(items, SYMBOL__asyncIterator);
          if ((usingAsyncIterator === undefined))
          {
            usingSyncIterator = AO__GetMethod(items, SYMBOL__iterator);
            if (!(usingSyncIterator === undefined))
            {
              iteratorRecord = AO__CreateAsyncFromSyncIterator(AO__GetIteratorFromMethod(items, usingSyncIterator));
            }

          }
          else
          {
            iteratorRecord = AO__GetIteratorFromMethod(items, usingAsyncIterator);
          }

          if (!(!(iteratorRecord === undefined))) { _pc = 15; continue; }
          if ((AO__IsConstructor(C) === true))
          {
            A = AO__Construct(C);
          }
          else
          {
            A = AO__ArrayCreate(0);
          }

          k = 0;

        case 1:
          if (!((k >= (Math.pow(2, 53) - 1)))) { _pc = 3; continue; }
          error = new TypeError();
          error_flag = ENUM__throw;
          _sub = AO__AsyncIteratorClose(iteratorRecord, error_flag, error);
          _resumeType = ENUM__normal; _resumeValue = undefined;

        case 2:
          _subResult = _sub(_resumeType, _resumeValue);
          if (_subResult.suspended) { _pc = 2; return _subResult; }
          return _subResult;

        case 3:
          Pk = AO__ToString(k);
          nextResult = AO__Call(iteratorRecord["NextMethod"], iteratorRecord["Iterator"]);
          try { _paused = AO__Await(nextResult); } catch (_e) { _resumeType = ENUM__throw; _resumeValue = _e; _pc = 4; continue; }
          _pc = 4;
          return { suspended: true, value: _paused };

        case 4:
          if (_resumeType === ENUM__throw) throw _resumeValue;
          nextResult = _resumeValue;
          if (!(AO__IsObject(nextResult)))
          {
            throw new TypeError;
          }

          done = AO__IteratorComplete(nextResult);
          if ((done === true))
          {
            AO__Set(A, "length", k, true);
            return { suspended: false, value: A };
          }

          nextValue = AO__IteratorValue(nextResult);
          if (!((mapping === true))) { _pc = 10; continue; }
          try
          {
            mappedValue = AO__Call(mapper, thisArg, [nextValue, k]);
            mappedValue_flag = ENUM__normal;
          }
          catch(_mappedValue_err)
          {
            mappedValue = _mappedValue_err;
            mappedValue_flag = ENUM__throw;
          }

          if (!((mappedValue_flag !== ENUM__normal))) { _pc = 6; continue; }
          _sub = AO__AsyncIteratorClose(iteratorRecord, mappedValue_flag, mappedValue);
          _resumeType = ENUM__normal; _resumeValue = undefined;

        case 5:
          _subResult = _sub(_resumeType, _resumeValue);
          if (_subResult.suspended) { _pc = 5; return _subResult; }
          return _subResult;

        case 6:
          mappedValue = mappedValue;
          try { _paused = AO__Await(mappedValue); } catch (_e) { _resumeType = ENUM__throw; _resumeValue = _e; _pc = 7; continue; }
          _pc = 7;
          return { suspended: true, value: _paused };

        case 7:
          mappedValue = _resumeValue;
          mappedValue_flag = _resumeType;
          if (!((mappedValue_flag !== ENUM__normal))) { _pc = 9; continue; }
          _sub = AO__AsyncIteratorClose(iteratorRecord, mappedValue_flag, mappedValue);
          _resumeType = ENUM__normal; _resumeValue = undefined;

        case 8:
          _subResult = _sub(_resumeType, _resumeValue);
          if (_subResult.suspended) { _pc = 8; return _subResult; }
          return _subResult;

        case 9:
          mappedValue = mappedValue;
          _pc = 11; continue;

        case 10:
          mappedValue = nextValue;

        case 11:
          try
          {
            defineStatus = AO__CreateDataPropertyOrThrow(A, Pk, mappedValue);
            defineStatus_flag = ENUM__normal;
          }
          catch(_defineStatus_err)
          {
            defineStatus = _defineStatus_err;
            defineStatus_flag = ENUM__throw;
          }

          if (!((defineStatus_flag !== ENUM__normal))) { _pc = 13; continue; }
          _sub = AO__AsyncIteratorClose(iteratorRecord, defineStatus_flag, defineStatus);
          _resumeType = ENUM__normal; _resumeValue = undefined;

        case 12:
          _subResult = _sub(_resumeType, _resumeValue);
          if (_subResult.suspended) { _pc = 12; return _subResult; }
          return _subResult;

        case 13:
          defineStatus = defineStatus;
          k = (k + 1);
          _pc = 1; continue;

        case 14:
          _pc = 22; continue;

        case 15:
          arrayLike = AO__ToObject(items);
          len = IN__LengthOfArrayLike(arrayLike);
          if ((AO__IsConstructor(C) === true))
          {
            A = AO__Construct(C, [len]);
          }
          else
          {
            A = AO__ArrayCreate(len);
          }

          k = 0;

        case 16:
          if (!((k < len))) { _pc = 21; continue; }
          Pk = AO__ToString(k);
          kValue = IN__GetIndex(arrayLike, k);
          try { _paused = AO__Await(kValue); } catch (_e) { _resumeType = ENUM__throw; _resumeValue = _e; _pc = 17; continue; }
          _pc = 17;
          return { suspended: true, value: _paused };

        case 17:
          if (_resumeType === ENUM__throw) throw _resumeValue;
          kValue = _resumeValue;
          if (!((mapping === true))) { _pc = 19; continue; }
          mappedValue = AO__Call(mapper, thisArg, [kValue, k]);
          try { _paused = AO__Await(mappedValue); } catch (_e) { _resumeType = ENUM__throw; _resumeValue = _e; _pc = 18; continue; }
          _pc = 18;
          return { suspended: true, value: _paused };

        case 18:
          if (_resumeType === ENUM__throw) throw _resumeValue;
          mappedValue = _resumeValue;
          _pc = 20; continue;

        case 19:
          mappedValue = kValue;

        case 20:
          AO__CreateDataPropertyOrThrow(A, Pk, mappedValue);
          k = (k + 1);
          _pc = 16; continue;

        case 21:
          AO__Set(A, "length", len, true);
          return { suspended: false, value: A };

        case 22:
          return { suspended: false, value: undefined };

        default:
          throw new Error("minipoly: unreachable state " + _pc);

      }
    }

  }
  ;})();
    IN__Context.push({});
    var _promiseCapability = AO__NewPromiseCapability(Promise);
    var _resultsClosure = function (type, value) { var result = _body(type, value); if (!result.suspended) result.ret = true; return result; };
    AO__AsyncFunctionStart(_promiseCapability, _resultsClosure);
    IN__Context.pop();
    return _promiseCapability["Promise"];
  }
   }).fromAsync,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
