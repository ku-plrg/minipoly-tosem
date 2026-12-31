"use strict";

var AO__Call = require("./abstract/Call");
var AO__CreateArrayFromList = require("./abstract/CreateArrayFromList");
var AO__CreateDataPropertyOrThrow = require("./abstract/CreateDataPropertyOrThrow");
var AO__CreateIteratorFromClosure = require("./abstract/CreateIteratorFromClosure");
var AO__Get = require("./abstract/Get");
var AO__GetIterator = require("./abstract/GetIterator");
var AO__GetIteratorDirect = require("./abstract/GetIteratorDirect");
var AO__GetIteratorFlattenable = require("./abstract/GetIteratorFlattenable");
var AO__GetMethod = require("./abstract/GetMethod");
var AO__GetOptionsObject = require("./abstract/GetOptionsObject");
var AO__GetStringOption = require("./abstract/GetStringOption");
var AO__IsCallable = require("./abstract/manual/IsCallable");
var AO__IsObject = require("./abstract/manual/IsObject");
var AO__IteratorClose = require("./abstract/IteratorClose");
var AO__IteratorCloseAll = require("./abstract/IteratorCloseAll");
var AO__IteratorStep = require("./abstract/IteratorStep");
var AO__IteratorStepValue = require("./abstract/IteratorStepValue");
var AO__IteratorZip = require("./abstract/IteratorZip");
var AO__OrdinaryCreateFromConstructor = require("./abstract/manual/OrdinaryCreateFromConstructor");
var AO__OrdinaryHasInstance = require("./abstract/OrdinaryHasInstance");
var AO__OrdinaryObjectCreate = require("./abstract/manual/OrdinaryObjectCreate");
var AO__SetterThatIgnoresPrototypeProperties = require("./abstract/SetterThatIgnoresPrototypeProperties");
var AO__ToBoolean = require("./abstract/manual/ToBoolean");
var AO__ToIntegerOrInfinity = require("./abstract/ToIntegerOrInfinity");
var AO__ToNumber = require("./abstract/ToNumber");
var AO__Yield = require("./abstract/Yield");
var ENUM__done = require("./internal/Enum")("done");
var ENUM__iterate_string_primitives = require("./internal/Enum")("iterate-string-primitives");
var ENUM__normal = require("./internal/Enum")("normal");
var ENUM__not_started = require("./internal/Enum")("not-started");
var ENUM__reject = require("./internal/Enum")("reject");
var ENUM__reject_primitives = require("./internal/Enum")("reject-primitives");
var ENUM__return = require("./internal/Enum")("return");
var ENUM__sync = require("./internal/Enum")("sync");
var ENUM__throw = require("./internal/Enum")("throw");
var ENUM__unused = require("./internal/Enum")("unused");
var IN__Append = require("./internal/Append");
var IN__Global = require("./internal/Global");
var IN__IsIntegralNumber = require("./internal/IsIntegralNumber");
var IN__IteratorHelperPrototype = require("./internal/IteratorHelperPrototype");
var IN__IteratorPrototype = require("./internal/IteratorPrototype");
var IN__M_GetOwnProperty = require("./internal/M_GetOwnProperty");
var IN__M_OwnPropertyKeys = require("./internal/M_OwnPropertyKeys");
var IN__ReturnCompletion = require("./internal/ReturnCompletion");
var IN__SlotsOf = require("./internal/SlotsOf");
var IN__WrapForValidIteratorPrototype = require("./internal/WrapForValidIteratorPrototype");
var SYMBOL__iterator = require("./internal/WellKnownSymbol")("iterator");
var SYMBOL__toStringTag = require("./internal/WellKnownSymbol")("toStringTag");

var Iterator = (() => {var _self = function Iterator() {
  if (((new.target === undefined || new.target === _self)))
  {
    throw new TypeError;
  }

  return AO__OrdinaryCreateFromConstructor(new.target, "%Iterator.prototype%");
}
; return _self;})();

Object.defineProperty(IN__Global, "Iterator", {
  value: Iterator,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator, "name", {
  value: "Iterator",
  writable: false,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator, "prototype", {
  value: IN__IteratorPrototype,
  writable: false,
  enumerable: false,
  configurable: false,
});

Object.defineProperty(Iterator.prototype, "constructor", {
  value: Iterator,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator, "concat", {
  value: ({ concat(...items) {
  var iterables = [];
  for (var _x0 = 0; _x0 < items.length; _x0++)
  {
    var item = items[_x0];
    if (!(AO__IsObject(item)))
    {
      throw new TypeError;
    }

    var method = AO__GetMethod(item, SYMBOL__iterator);
    if ((method === undefined))
    {
      throw new TypeError;
    }

    IN__Append(iterables, {"OpenMethod": method, "Iterable": item})
  }

  var closure = (() => {
var _pc = 0;
var iterable, iter, iteratorRecord, innerAlive, innerValue, completion, completion_flag, _x1, _sub, _subResult;
var _self = function (_resumeType, _resumeValue) {
  while (true)
  {
    switch (_pc)
    {
      case 0:
        _x1 = 0;

      case 1:
        if (!(_x1 < iterables.length)) { _pc = 7; continue; }
        iterable = iterables[_x1];
        iter = AO__Call(iterable["OpenMethod"], iterable["Iterable"]);
        if (!(AO__IsObject(iter)))
        {
          throw new TypeError;
        }

        iteratorRecord = AO__GetIteratorDirect(iter);
        innerAlive = true;

      case 2:
        if (!((innerAlive === true))) { _pc = 6; continue; }
        innerValue = AO__IteratorStepValue(iteratorRecord);
        if (!((innerValue === ENUM__done))) { _pc = 3; continue; }
        innerAlive = false;
        _pc = 5; continue;

      case 3:
        _sub = AO__Yield(innerValue);
        _resumeType = ENUM__normal; _resumeValue = undefined;

      case 4:
        try { _subResult = _sub(_resumeType, _resumeValue); if (_subResult.suspended) { _pc = 4; return _subResult; } completion = _subResult.value; completion_flag = _subResult.ret ? ENUM__return : ENUM__normal; } catch (_e) { completion = _e; completion_flag = ENUM__throw; }
        if ((completion_flag !== ENUM__normal))
        {
          var _x2 = AO__IteratorClose(iteratorRecord, completion_flag, completion);
          if (_x2 instanceof IN__ReturnCompletion) return { suspended: false, value: _x2.value, ret: true }; return { suspended: false, value: _x2 };
        }


      case 5:
        _pc = 2; continue;

      case 6:
        _x1++;
        _pc = 1; continue;

      case 7:
        return { suspended: false, value: undefined, ret: true };

      default:
        throw new Error("minipoly: unreachable state " + _pc);

    }
  }

}
; return _self;})();
  var gen = AO__CreateIteratorFromClosure(closure, "Iterator Helper", IN__IteratorHelperPrototype, ["UnderlyingIterators"]);
  IN__SlotsOf(gen)["UnderlyingIterators"] = [];
  return gen;
}
 }).concat,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator, "from", {
  value: ({ from(O) {
  var iteratorRecord = AO__GetIteratorFlattenable(O, ENUM__iterate_string_primitives);
  var hasInstance = AO__OrdinaryHasInstance(Iterator, iteratorRecord["Iterator"]);
  if ((hasInstance === true))
  {
    return iteratorRecord["Iterator"];
  }

  var wrapper = AO__OrdinaryObjectCreate(IN__WrapForValidIteratorPrototype, ["Iterated"]);
  IN__SlotsOf(wrapper)["Iterated"] = iteratorRecord;
  return wrapper;
}
 }).from,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "chunks", {
  value: ({ chunks(chunkSize) {
  var obj = this;
  if (!(AO__IsObject(obj)))
  {
    throw new TypeError;
  }

  var iterated = {"Iterator": obj, "NextMethod": undefined, "Done": false};
  if (!(IN__IsIntegralNumber(chunkSize)))
  {
    var error = new TypeError();
    var error_flag = ENUM__throw;
    var _x0 = AO__IteratorClose(iterated, error_flag, error);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }

  if (!(chunkSize >= 1 && chunkSize <= (Math.pow(2, 32) - 1)))
  {
    var error = new RangeError();
    var error_flag = ENUM__throw;
    var _x1 = AO__IteratorClose(iterated, error_flag, error);
    return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
  }

  iterated = AO__GetIteratorDirect(obj);
  var closure = (() => {
var _pc = 0;
var buffer, value, completion, completion_flag, _sub, _subResult;
var _self = function (_resumeType, _resumeValue) {
  while (true)
  {
    switch (_pc)
    {
      case 0:
        buffer = [];

      case 1:
        value = AO__IteratorStepValue(iterated);
        if (!((value === ENUM__done))) { _pc = 4; continue; }
        if (!(!((buffer.length === 0)))) { _pc = 3; continue; }
        _sub = AO__Yield(AO__CreateArrayFromList(buffer));
        _resumeType = ENUM__normal; _resumeValue = undefined;

      case 2:
        _subResult = _sub(_resumeType, _resumeValue);
        if (_subResult.suspended) { _pc = 2; return _subResult; }
        if (_subResult.ret) return _subResult;

      case 3:
        return { suspended: false, value: undefined, ret: true };

      case 4:
        IN__Append(buffer, value)
        if (!((buffer.length === chunkSize))) { _pc = 6; continue; }
        _sub = AO__Yield(AO__CreateArrayFromList(buffer));
        _resumeType = ENUM__normal; _resumeValue = undefined;

      case 5:
        try { _subResult = _sub(_resumeType, _resumeValue); if (_subResult.suspended) { _pc = 5; return _subResult; } completion = _subResult.value; completion_flag = _subResult.ret ? ENUM__return : ENUM__normal; } catch (_e) { completion = _e; completion_flag = ENUM__throw; }
        if ((completion_flag !== ENUM__normal))
        {
          var _x2 = AO__IteratorClose(iterated, completion_flag, completion);
          if (_x2 instanceof IN__ReturnCompletion) return { suspended: false, value: _x2.value, ret: true }; return { suspended: false, value: _x2 };
        }

        completion = completion;
        buffer = [];

      case 6:
        _pc = 1; continue;

      case 7:
        return { suspended: false, value: undefined };

      default:
        throw new Error("minipoly: unreachable state " + _pc);

    }
  }

}
; return _self;})();
  var result = AO__CreateIteratorFromClosure(closure, "Iterator Helper", IN__IteratorHelperPrototype, ["UnderlyingIterators"]);
  IN__SlotsOf(result)["UnderlyingIterators"] = [iterated];
  return result;
}
 }).chunks,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "drop", {
  value: ({ drop(limit) {
  var O = this;
  if (!(AO__IsObject(O)))
  {
    throw new TypeError;
  }

  var iterated = {"Iterator": O, "NextMethod": undefined, "Done": false};
  try
  {
    var numLimit = AO__ToNumber(limit);
    var numLimit_flag = ENUM__normal;
  }
  catch(_numLimit_err)
  {
    numLimit = _numLimit_err;
    var numLimit_flag = ENUM__throw;
  }

  if ((numLimit_flag !== ENUM__normal))
  {
    var _x0 = AO__IteratorClose(iterated, numLimit_flag, numLimit);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }

  numLimit = numLimit;
  if ((numLimit !== numLimit))
  {
    var error = new RangeError();
    var error_flag = ENUM__throw;
    var _x1 = AO__IteratorClose(iterated, error_flag, error);
    return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
  }

  var integerLimit = AO__ToIntegerOrInfinity(numLimit);
  if ((integerLimit < 0))
  {
    var error = new RangeError();
    var error_flag = ENUM__throw;
    var _x2 = AO__IteratorClose(iterated, error_flag, error);
    return (_x2 instanceof IN__ReturnCompletion) ? _x2.value : _x2;
  }

  iterated = AO__GetIteratorDirect(O);
  var closure = (() => {
var _pc = 0;
var remaining, next, value, completion, completion_flag, _sub, _subResult;
var _self = function (_resumeType, _resumeValue) {
  while (true)
  {
    switch (_pc)
    {
      case 0:
        remaining = integerLimit;
        while ((remaining > 0))
        {
          if ((remaining !== Infinity))
          {
            remaining = (remaining - 1);
          }

          next = AO__IteratorStep(iterated);
          if ((next === ENUM__done))
          {
            return { suspended: false, value: undefined, ret: true };
          }

        }


      case 1:
        value = AO__IteratorStepValue(iterated);
        if ((value === ENUM__done))
        {
          return { suspended: false, value: undefined, ret: true };
        }

        _sub = AO__Yield(value);
        _resumeType = ENUM__normal; _resumeValue = undefined;

      case 2:
        try { _subResult = _sub(_resumeType, _resumeValue); if (_subResult.suspended) { _pc = 2; return _subResult; } completion = _subResult.value; completion_flag = _subResult.ret ? ENUM__return : ENUM__normal; } catch (_e) { completion = _e; completion_flag = ENUM__throw; }
        if ((completion_flag !== ENUM__normal))
        {
          var _x3 = AO__IteratorClose(iterated, completion_flag, completion);
          if (_x3 instanceof IN__ReturnCompletion) return { suspended: false, value: _x3.value, ret: true }; return { suspended: false, value: _x3 };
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
  var result = AO__CreateIteratorFromClosure(closure, "Iterator Helper", IN__IteratorHelperPrototype, ["UnderlyingIterators"]);
  IN__SlotsOf(result)["UnderlyingIterators"] = [iterated];
  return result;
}
 }).drop,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "every", {
  value: ({ every(predicate) {
  var O = this;
  if (!(AO__IsObject(O)))
  {
    throw new TypeError;
  }

  var iterated = {"Iterator": O, "NextMethod": undefined, "Done": false};
  if ((AO__IsCallable(predicate) === false))
  {
    var error = new TypeError();
    var error_flag = ENUM__throw;
    var _x0 = AO__IteratorClose(iterated, error_flag, error);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }

  iterated = AO__GetIteratorDirect(O);
  var counter = 0;
  while (true)
  {
    var value = AO__IteratorStepValue(iterated);
    if ((value === ENUM__done))
    {
      return true;
    }

    try
    {
      var result = AO__Call(predicate, undefined, [value, counter]);
      var result_flag = ENUM__normal;
    }
    catch(_result_err)
    {
      result = _result_err;
      var result_flag = ENUM__throw;
    }

    if ((result_flag !== ENUM__normal))
    {
      var _x1 = AO__IteratorClose(iterated, result_flag, result);
      return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
    }

    result = result;
    if ((AO__ToBoolean(result) === false))
    {
      var _x2 = AO__IteratorClose(iterated, ENUM__normal, false);
      return (_x2 instanceof IN__ReturnCompletion) ? _x2.value : _x2;
    }

    counter = (counter + 1);
  }

}
 }).every,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "filter", {
  value: ({ filter(predicate) {
  var O = this;
  if (!(AO__IsObject(O)))
  {
    throw new TypeError;
  }

  var iterated = {"Iterator": O, "NextMethod": undefined, "Done": false};
  if ((AO__IsCallable(predicate) === false))
  {
    var error = new TypeError();
    var error_flag = ENUM__throw;
    var _x0 = AO__IteratorClose(iterated, error_flag, error);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }

  iterated = AO__GetIteratorDirect(O);
  var closure = (() => {
var _pc = 0;
var counter, value, selected, selected_flag, completion, completion_flag, _sub, _subResult;
var _self = function (_resumeType, _resumeValue) {
  while (true)
  {
    switch (_pc)
    {
      case 0:
        counter = 0;

      case 1:
        value = AO__IteratorStepValue(iterated);
        if ((value === ENUM__done))
        {
          return { suspended: false, value: undefined, ret: true };
        }

        try
        {
          selected = AO__Call(predicate, undefined, [value, counter]);
          selected_flag = ENUM__normal;
        }
        catch(_selected_err)
        {
          selected = _selected_err;
          selected_flag = ENUM__throw;
        }

        if ((selected_flag !== ENUM__normal))
        {
          var _x1 = AO__IteratorClose(iterated, selected_flag, selected);
          if (_x1 instanceof IN__ReturnCompletion) return { suspended: false, value: _x1.value, ret: true }; return { suspended: false, value: _x1 };
        }

        selected = selected;
        if (!((AO__ToBoolean(selected) === true))) { _pc = 3; continue; }
        _sub = AO__Yield(value);
        _resumeType = ENUM__normal; _resumeValue = undefined;

      case 2:
        try { _subResult = _sub(_resumeType, _resumeValue); if (_subResult.suspended) { _pc = 2; return _subResult; } completion = _subResult.value; completion_flag = _subResult.ret ? ENUM__return : ENUM__normal; } catch (_e) { completion = _e; completion_flag = ENUM__throw; }
        if ((completion_flag !== ENUM__normal))
        {
          var _x2 = AO__IteratorClose(iterated, completion_flag, completion);
          if (_x2 instanceof IN__ReturnCompletion) return { suspended: false, value: _x2.value, ret: true }; return { suspended: false, value: _x2 };
        }

        completion = completion;

      case 3:
        counter = (counter + 1);
        _pc = 1; continue;

      case 4:
        return { suspended: false, value: undefined };

      default:
        throw new Error("minipoly: unreachable state " + _pc);

    }
  }

}
; return _self;})();
  var result = AO__CreateIteratorFromClosure(closure, "Iterator Helper", IN__IteratorHelperPrototype, ["UnderlyingIterators"]);
  IN__SlotsOf(result)["UnderlyingIterators"] = [iterated];
  return result;
}
 }).filter,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "find", {
  value: ({ find(predicate) {
  var O = this;
  if (!(AO__IsObject(O)))
  {
    throw new TypeError;
  }

  var iterated = {"Iterator": O, "NextMethod": undefined, "Done": false};
  if ((AO__IsCallable(predicate) === false))
  {
    var error = new TypeError();
    var error_flag = ENUM__throw;
    var _x0 = AO__IteratorClose(iterated, error_flag, error);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }

  iterated = AO__GetIteratorDirect(O);
  var counter = 0;
  while (true)
  {
    var value = AO__IteratorStepValue(iterated);
    if ((value === ENUM__done))
    {
      return undefined;
    }

    try
    {
      var result = AO__Call(predicate, undefined, [value, counter]);
      var result_flag = ENUM__normal;
    }
    catch(_result_err)
    {
      result = _result_err;
      var result_flag = ENUM__throw;
    }

    if ((result_flag !== ENUM__normal))
    {
      var _x1 = AO__IteratorClose(iterated, result_flag, result);
      return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
    }

    result = result;
    if ((AO__ToBoolean(result) === true))
    {
      var _x2 = AO__IteratorClose(iterated, ENUM__normal, value);
      return (_x2 instanceof IN__ReturnCompletion) ? _x2.value : _x2;
    }

    counter = (counter + 1);
  }

}
 }).find,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "flatMap", {
  value: ({ flatMap(mapper) {
  var O = this;
  if (!(AO__IsObject(O)))
  {
    throw new TypeError;
  }

  var iterated = {"Iterator": O, "NextMethod": undefined, "Done": false};
  if ((AO__IsCallable(mapper) === false))
  {
    var error = new TypeError();
    var error_flag = ENUM__throw;
    var _x0 = AO__IteratorClose(iterated, error_flag, error);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }

  iterated = AO__GetIteratorDirect(O);
  var closure = (() => {
var _pc = 0;
var counter, value, mapped, mapped_flag, innerIterator, innerIterator_flag, innerAlive, innerValue, innerValue_flag, completion, completion_flag, backupCompletion, backupCompletion_flag, _sub, _subResult;
var _self = function (_resumeType, _resumeValue) {
  while (true)
  {
    switch (_pc)
    {
      case 0:
        counter = 0;

      case 1:
        value = AO__IteratorStepValue(iterated);
        if ((value === ENUM__done))
        {
          return { suspended: false, value: undefined, ret: true };
        }

        try
        {
          mapped = AO__Call(mapper, undefined, [value, counter]);
          mapped_flag = ENUM__normal;
        }
        catch(_mapped_err)
        {
          mapped = _mapped_err;
          mapped_flag = ENUM__throw;
        }

        if ((mapped_flag !== ENUM__normal))
        {
          var _x1 = AO__IteratorClose(iterated, mapped_flag, mapped);
          if (_x1 instanceof IN__ReturnCompletion) return { suspended: false, value: _x1.value, ret: true }; return { suspended: false, value: _x1 };
        }

        mapped = mapped;
        try
        {
          innerIterator = AO__GetIteratorFlattenable(mapped, ENUM__reject_primitives);
          innerIterator_flag = ENUM__normal;
        }
        catch(_innerIterator_err)
        {
          innerIterator = _innerIterator_err;
          innerIterator_flag = ENUM__throw;
        }

        if ((innerIterator_flag !== ENUM__normal))
        {
          var _x2 = AO__IteratorClose(iterated, innerIterator_flag, innerIterator);
          if (_x2 instanceof IN__ReturnCompletion) return { suspended: false, value: _x2.value, ret: true }; return { suspended: false, value: _x2 };
        }

        innerIterator = innerIterator;
        innerAlive = true;

      case 2:
        if (!((innerAlive === true))) { _pc = 6; continue; }
        try
        {
          innerValue = AO__IteratorStepValue(innerIterator);
          innerValue_flag = ENUM__normal;
        }
        catch(_innerValue_err)
        {
          innerValue = _innerValue_err;
          innerValue_flag = ENUM__throw;
        }

        if ((innerValue_flag !== ENUM__normal))
        {
          var _x3 = AO__IteratorClose(iterated, innerValue_flag, innerValue);
          if (_x3 instanceof IN__ReturnCompletion) return { suspended: false, value: _x3.value, ret: true }; return { suspended: false, value: _x3 };
        }

        innerValue = innerValue;
        if (!((innerValue === ENUM__done))) { _pc = 3; continue; }
        innerAlive = false;
        _pc = 5; continue;

      case 3:
        _sub = AO__Yield(innerValue);
        _resumeType = ENUM__normal; _resumeValue = undefined;

      case 4:
        try { _subResult = _sub(_resumeType, _resumeValue); if (_subResult.suspended) { _pc = 4; return _subResult; } completion = _subResult.value; completion_flag = _subResult.ret ? ENUM__return : ENUM__normal; } catch (_e) { completion = _e; completion_flag = ENUM__throw; }
        if ((completion_flag !== ENUM__normal))
        {
          try
          {
            backupCompletion = AO__IteratorClose(innerIterator, completion_flag, completion);
            backupCompletion_flag = ENUM__normal;
            if (backupCompletion instanceof IN__ReturnCompletion) { backupCompletion_flag = ENUM__return; backupCompletion = backupCompletion.value; }
          }
          catch(_backupCompletion_err)
          {
            backupCompletion = _backupCompletion_err;
            backupCompletion_flag = ENUM__throw;
          }

          if ((backupCompletion_flag !== ENUM__normal))
          {
            var _x4 = AO__IteratorClose(iterated, backupCompletion_flag, backupCompletion);
            if (_x4 instanceof IN__ReturnCompletion) return { suspended: false, value: _x4.value, ret: true }; return { suspended: false, value: _x4 };
          }

          backupCompletion = backupCompletion;
          var _x5 = AO__IteratorClose(iterated, completion_flag, completion);
          if (_x5 instanceof IN__ReturnCompletion) return { suspended: false, value: _x5.value, ret: true }; return { suspended: false, value: _x5 };
        }


      case 5:
        _pc = 2; continue;

      case 6:
        counter = (counter + 1);
        _pc = 1; continue;

      case 7:
        return { suspended: false, value: undefined };

      default:
        throw new Error("minipoly: unreachable state " + _pc);

    }
  }

}
; return _self;})();
  var result = AO__CreateIteratorFromClosure(closure, "Iterator Helper", IN__IteratorHelperPrototype, ["UnderlyingIterators"]);
  IN__SlotsOf(result)["UnderlyingIterators"] = [iterated];
  return result;
}
 }).flatMap,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "forEach", {
  value: ({ forEach(procedure) {
  var O = this;
  if (!(AO__IsObject(O)))
  {
    throw new TypeError;
  }

  var iterated = {"Iterator": O, "NextMethod": undefined, "Done": false};
  if ((AO__IsCallable(procedure) === false))
  {
    var error = new TypeError();
    var error_flag = ENUM__throw;
    var _x0 = AO__IteratorClose(iterated, error_flag, error);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }

  iterated = AO__GetIteratorDirect(O);
  var counter = 0;
  while (true)
  {
    var value = AO__IteratorStepValue(iterated);
    if ((value === ENUM__done))
    {
      return undefined;
    }

    try
    {
      var result = AO__Call(procedure, undefined, [value, counter]);
      var result_flag = ENUM__normal;
    }
    catch(_result_err)
    {
      result = _result_err;
      var result_flag = ENUM__throw;
    }

    if ((result_flag !== ENUM__normal))
    {
      var _x1 = AO__IteratorClose(iterated, result_flag, result);
      return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
    }

    result = result;
    counter = (counter + 1);
  }

}
 }).forEach,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "map", {
  value: ({ map(mapper) {
  var O = this;
  if (!(AO__IsObject(O)))
  {
    throw new TypeError;
  }

  var iterated = {"Iterator": O, "NextMethod": undefined, "Done": false};
  if ((AO__IsCallable(mapper) === false))
  {
    var error = new TypeError();
    var error_flag = ENUM__throw;
    var _x0 = AO__IteratorClose(iterated, error_flag, error);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }

  iterated = AO__GetIteratorDirect(O);
  var closure = (() => {
var _pc = 0;
var counter, value, mapped, mapped_flag, completion, completion_flag, _sub, _subResult;
var _self = function (_resumeType, _resumeValue) {
  while (true)
  {
    switch (_pc)
    {
      case 0:
        counter = 0;

      case 1:
        value = AO__IteratorStepValue(iterated);
        if ((value === ENUM__done))
        {
          return { suspended: false, value: undefined, ret: true };
        }

        try
        {
          mapped = AO__Call(mapper, undefined, [value, counter]);
          mapped_flag = ENUM__normal;
        }
        catch(_mapped_err)
        {
          mapped = _mapped_err;
          mapped_flag = ENUM__throw;
        }

        if ((mapped_flag !== ENUM__normal))
        {
          var _x1 = AO__IteratorClose(iterated, mapped_flag, mapped);
          if (_x1 instanceof IN__ReturnCompletion) return { suspended: false, value: _x1.value, ret: true }; return { suspended: false, value: _x1 };
        }

        mapped = mapped;
        _sub = AO__Yield(mapped);
        _resumeType = ENUM__normal; _resumeValue = undefined;

      case 2:
        try { _subResult = _sub(_resumeType, _resumeValue); if (_subResult.suspended) { _pc = 2; return _subResult; } completion = _subResult.value; completion_flag = _subResult.ret ? ENUM__return : ENUM__normal; } catch (_e) { completion = _e; completion_flag = ENUM__throw; }
        if ((completion_flag !== ENUM__normal))
        {
          var _x2 = AO__IteratorClose(iterated, completion_flag, completion);
          if (_x2 instanceof IN__ReturnCompletion) return { suspended: false, value: _x2.value, ret: true }; return { suspended: false, value: _x2 };
        }

        completion = completion;
        counter = (counter + 1);
        _pc = 1; continue;

      case 3:
        return { suspended: false, value: undefined };

      default:
        throw new Error("minipoly: unreachable state " + _pc);

    }
  }

}
; return _self;})();
  var result = AO__CreateIteratorFromClosure(closure, "Iterator Helper", IN__IteratorHelperPrototype, ["UnderlyingIterators"]);
  IN__SlotsOf(result)["UnderlyingIterators"] = [iterated];
  return result;
}
 }).map,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "reduce", {
  value: ({ reduce(reducer) {
  var initialValueIsPresent = arguments.length > 1;
  var initialValue = arguments.length > 1 ? arguments[1] : undefined;
  var O = this;
  if (!(AO__IsObject(O)))
  {
    throw new TypeError;
  }

  var iterated = {"Iterator": O, "NextMethod": undefined, "Done": false};
  if ((AO__IsCallable(reducer) === false))
  {
    var error = new TypeError();
    var error_flag = ENUM__throw;
    var _x0 = AO__IteratorClose(iterated, error_flag, error);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }

  iterated = AO__GetIteratorDirect(O);
  if (!(initialValueIsPresent))
  {
    var accumulator = AO__IteratorStepValue(iterated);
    if ((accumulator === ENUM__done))
    {
      throw new TypeError;
    }

    var counter = 1;
  }
  else
  {
    var accumulator = initialValue;
    var counter = 0;
  }

  while (true)
  {
    var value = AO__IteratorStepValue(iterated);
    if ((value === ENUM__done))
    {
      return accumulator;
    }

    try
    {
      var result = AO__Call(reducer, undefined, [accumulator, value, counter]);
      var result_flag = ENUM__normal;
    }
    catch(_result_err)
    {
      result = _result_err;
      var result_flag = ENUM__throw;
    }

    if ((result_flag !== ENUM__normal))
    {
      var _x1 = AO__IteratorClose(iterated, result_flag, result);
      return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
    }

    result = result;
    accumulator = result;
    counter = (counter + 1);
  }

}
 }).reduce,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "some", {
  value: ({ some(predicate) {
  var O = this;
  if (!(AO__IsObject(O)))
  {
    throw new TypeError;
  }

  var iterated = {"Iterator": O, "NextMethod": undefined, "Done": false};
  if ((AO__IsCallable(predicate) === false))
  {
    var error = new TypeError();
    var error_flag = ENUM__throw;
    var _x0 = AO__IteratorClose(iterated, error_flag, error);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }

  iterated = AO__GetIteratorDirect(O);
  var counter = 0;
  while (true)
  {
    var value = AO__IteratorStepValue(iterated);
    if ((value === ENUM__done))
    {
      return false;
    }

    try
    {
      var result = AO__Call(predicate, undefined, [value, counter]);
      var result_flag = ENUM__normal;
    }
    catch(_result_err)
    {
      result = _result_err;
      var result_flag = ENUM__throw;
    }

    if ((result_flag !== ENUM__normal))
    {
      var _x1 = AO__IteratorClose(iterated, result_flag, result);
      return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
    }

    result = result;
    if ((AO__ToBoolean(result) === true))
    {
      var _x2 = AO__IteratorClose(iterated, ENUM__normal, true);
      return (_x2 instanceof IN__ReturnCompletion) ? _x2.value : _x2;
    }

    counter = (counter + 1);
  }

}
 }).some,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "take", {
  value: ({ take(limit) {
  var O = this;
  if (!(AO__IsObject(O)))
  {
    throw new TypeError;
  }

  var iterated = {"Iterator": O, "NextMethod": undefined, "Done": false};
  try
  {
    var numLimit = AO__ToNumber(limit);
    var numLimit_flag = ENUM__normal;
  }
  catch(_numLimit_err)
  {
    numLimit = _numLimit_err;
    var numLimit_flag = ENUM__throw;
  }

  if ((numLimit_flag !== ENUM__normal))
  {
    var _x0 = AO__IteratorClose(iterated, numLimit_flag, numLimit);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }

  numLimit = numLimit;
  if ((numLimit !== numLimit))
  {
    var error = new RangeError();
    var error_flag = ENUM__throw;
    var _x1 = AO__IteratorClose(iterated, error_flag, error);
    return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
  }

  var integerLimit = AO__ToIntegerOrInfinity(numLimit);
  if ((integerLimit < 0))
  {
    var error = new RangeError();
    var error_flag = ENUM__throw;
    var _x2 = AO__IteratorClose(iterated, error_flag, error);
    return (_x2 instanceof IN__ReturnCompletion) ? _x2.value : _x2;
  }

  iterated = AO__GetIteratorDirect(O);
  var closure = (() => {
var _pc = 0;
var remaining, value, completion, completion_flag, _sub, _subResult;
var _self = function (_resumeType, _resumeValue) {
  while (true)
  {
    switch (_pc)
    {
      case 0:
        remaining = integerLimit;

      case 1:
        if ((remaining === 0))
        {
          var _x3 = AO__IteratorClose(iterated, ENUM__return, undefined);
          if (_x3 instanceof IN__ReturnCompletion) return { suspended: false, value: _x3.value, ret: true }; return { suspended: false, value: _x3 };
        }

        if ((remaining !== Infinity))
        {
          remaining = (remaining - 1);
        }

        value = AO__IteratorStepValue(iterated);
        if ((value === ENUM__done))
        {
          return { suspended: false, value: undefined, ret: true };
        }

        _sub = AO__Yield(value);
        _resumeType = ENUM__normal; _resumeValue = undefined;

      case 2:
        try { _subResult = _sub(_resumeType, _resumeValue); if (_subResult.suspended) { _pc = 2; return _subResult; } completion = _subResult.value; completion_flag = _subResult.ret ? ENUM__return : ENUM__normal; } catch (_e) { completion = _e; completion_flag = ENUM__throw; }
        if ((completion_flag !== ENUM__normal))
        {
          var _x4 = AO__IteratorClose(iterated, completion_flag, completion);
          if (_x4 instanceof IN__ReturnCompletion) return { suspended: false, value: _x4.value, ret: true }; return { suspended: false, value: _x4 };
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
  var result = AO__CreateIteratorFromClosure(closure, "Iterator Helper", IN__IteratorHelperPrototype, ["UnderlyingIterators"]);
  IN__SlotsOf(result)["UnderlyingIterators"] = [iterated];
  return result;
}
 }).take,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "toArray", {
  value: ({ toArray() {
  var O = this;
  if (!(AO__IsObject(O)))
  {
    throw new TypeError;
  }

  var iterated = AO__GetIteratorDirect(O);
  var items = [];
  while (true)
  {
    var value = AO__IteratorStepValue(iterated);
    if ((value === ENUM__done))
    {
      return AO__CreateArrayFromList(items);
    }

    IN__Append(items, value)
  }

}
 }).toArray,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "windows", {
  value: ({ windows(windowSize) {
  var undersized = arguments.length > 1 ? arguments[1] : undefined;
  var obj = this;
  if (!(AO__IsObject(obj)))
  {
    throw new TypeError;
  }

  var iterated = {"Iterator": obj, "NextMethod": undefined, "Done": false};
  if (!(IN__IsIntegralNumber(windowSize)))
  {
    var error = new TypeError();
    var error_flag = ENUM__throw;
    var _x0 = AO__IteratorClose(iterated, error_flag, error);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }

  if (!(windowSize >= 1 && windowSize <= (Math.pow(2, 32) - 1)))
  {
    var error = new RangeError();
    var error_flag = ENUM__throw;
    var _x1 = AO__IteratorClose(iterated, error_flag, error);
    return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
  }

  if ((undersized === undefined))
  {
    undersized = "only-full";
  }

  if (!((undersized === "only-full" || undersized === "allow-partial")))
  {
    var error = new TypeError();
    var error_flag = ENUM__throw;
    var _x2 = AO__IteratorClose(iterated, error_flag, error);
    return (_x2 instanceof IN__ReturnCompletion) ? _x2.value : _x2;
  }

  iterated = AO__GetIteratorDirect(obj);
  var closure = (() => {
var _pc = 0;
var buffer, value, completion, completion_flag, _sub, _subResult;
var _self = function (_resumeType, _resumeValue) {
  while (true)
  {
    switch (_pc)
    {
      case 0:
        buffer = [];

      case 1:
        value = AO__IteratorStepValue(iterated);
        if (!((value === ENUM__done))) { _pc = 4; continue; }
        if (!(((undersized === "allow-partial") && (!((buffer.length === 0)) && (buffer.length < windowSize))))) { _pc = 3; continue; }
        _sub = AO__Yield(AO__CreateArrayFromList(buffer));
        _resumeType = ENUM__normal; _resumeValue = undefined;

      case 2:
        _subResult = _sub(_resumeType, _resumeValue);
        if (_subResult.suspended) { _pc = 2; return _subResult; }
        if (_subResult.ret) return _subResult;

      case 3:
        return { suspended: false, value: undefined, ret: true };

      case 4:
        if ((buffer.length === windowSize))
        {
          buffer.shift()
        }

        IN__Append(buffer, value)
        if (!((buffer.length === windowSize))) { _pc = 6; continue; }
        _sub = AO__Yield(AO__CreateArrayFromList(buffer));
        _resumeType = ENUM__normal; _resumeValue = undefined;

      case 5:
        try { _subResult = _sub(_resumeType, _resumeValue); if (_subResult.suspended) { _pc = 5; return _subResult; } completion = _subResult.value; completion_flag = _subResult.ret ? ENUM__return : ENUM__normal; } catch (_e) { completion = _e; completion_flag = ENUM__throw; }
        if ((completion_flag !== ENUM__normal))
        {
          var _x3 = AO__IteratorClose(iterated, completion_flag, completion);
          if (_x3 instanceof IN__ReturnCompletion) return { suspended: false, value: _x3.value, ret: true }; return { suspended: false, value: _x3 };
        }

        completion = completion;

      case 6:
        _pc = 1; continue;

      case 7:
        return { suspended: false, value: undefined };

      default:
        throw new Error("minipoly: unreachable state " + _pc);

    }
  }

}
; return _self;})();
  var result = AO__CreateIteratorFromClosure(closure, "Iterator Helper", IN__IteratorHelperPrototype, ["UnderlyingIterators"]);
  IN__SlotsOf(result)["UnderlyingIterators"] = [iterated];
  return result;
}
 }).windows,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, Symbol.iterator, {
  value: ({ [Symbol.iterator]() {
  return this;
}
 })[Symbol.iterator],
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator, "zip", {
  value: ({ zip(iterables) {
  var options = arguments.length > 1 ? arguments[1] : undefined;
  if (!(AO__IsObject(iterables)))
  {
    throw new TypeError;
  }

  options = AO__GetOptionsObject(options);
  var mode = AO__GetStringOption(options, "mode", ENUM__reject, ["shortest", "longest", "strict"], "shortest");
  var paddingOption = undefined;
  if ((mode === "longest"))
  {
    paddingOption = AO__Get(options, "padding");
    if ((!(paddingOption === undefined) && !(AO__IsObject(paddingOption))))
    {
      throw new TypeError;
    }

  }

  var iters = [];
  var padding = [];
  var inputIter = AO__GetIterator(iterables, ENUM__sync);
  var next = ENUM__not_started;
  while (!(next === ENUM__done))
  {
    try
    {
      next = AO__IteratorStepValue(inputIter);
      var next_flag = ENUM__normal;
    }
    catch(_next_err)
    {
      next = _next_err;
      var next_flag = ENUM__throw;
    }

    if ((next_flag !== ENUM__normal))
    {
      var _x0 = AO__IteratorCloseAll(iters, next_flag, next);
      return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
    }

    next = next;
    if (!(next === ENUM__done))
    {
      try
      {
        var iter = AO__GetIteratorFlattenable(next, ENUM__reject_primitives);
        var iter_flag = ENUM__normal;
      }
      catch(_iter_err)
      {
        iter = _iter_err;
        var iter_flag = ENUM__throw;
      }

      var needClosing = [].concat([inputIter], iters);
      if ((iter_flag !== ENUM__normal))
      {
        var _x1 = AO__IteratorCloseAll(needClosing, iter_flag, iter);
        return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
      }

      iter = iter;
      IN__Append(iters, iter)
    }

  }

  var iterCount = iters.length;
  if ((mode === "longest"))
  {
    if ((paddingOption === undefined))
    {
      var _x2 = iterCount;
      for (var _x3 = 0; _x3 <_x2; _x3++)
      {
        IN__Append(padding, undefined)
      }

    }
    else
    {
      try
      {
        var paddingIter = AO__GetIterator(paddingOption, ENUM__sync);
        var paddingIter_flag = ENUM__normal;
      }
      catch(_paddingIter_err)
      {
        paddingIter = _paddingIter_err;
        var paddingIter_flag = ENUM__throw;
      }

      if ((paddingIter_flag !== ENUM__normal))
      {
        var _x4 = AO__IteratorCloseAll(iters, paddingIter_flag, paddingIter);
        return (_x4 instanceof IN__ReturnCompletion) ? _x4.value : _x4;
      }

      paddingIter = paddingIter;
      var usingIterator = true;
      var _x5 = iterCount;
      for (var _x6 = 0; _x6 <_x5; _x6++)
      {
        if ((usingIterator === true))
        {
          try
          {
            next = AO__IteratorStepValue(paddingIter);
            var next_flag = ENUM__normal;
          }
          catch(_next_err)
          {
            next = _next_err;
            var next_flag = ENUM__throw;
          }

          if ((next_flag !== ENUM__normal))
          {
            var _x7 = AO__IteratorCloseAll(iters, next_flag, next);
            return (_x7 instanceof IN__ReturnCompletion) ? _x7.value : _x7;
          }

          next = next;
          if ((next === ENUM__done))
          {
            usingIterator = false;
          }
          else
          {
            IN__Append(padding, next)
          }

        }

        if ((usingIterator === false))
        {
          IN__Append(padding, undefined)
        }

      }

      if ((usingIterator === true))
      {
        try
        {
          var completion = AO__IteratorClose(paddingIter, ENUM__normal, ENUM__unused);
          var completion_flag = ENUM__normal;
          if (completion instanceof IN__ReturnCompletion) { completion_flag = ENUM__return; completion = completion.value; }
        }
        catch(_completion_err)
        {
          completion = _completion_err;
          var completion_flag = ENUM__throw;
        }

        if ((completion_flag !== ENUM__normal))
        {
          var _x8 = AO__IteratorCloseAll(iters, completion_flag, completion);
          return (_x8 instanceof IN__ReturnCompletion) ? _x8.value : _x8;
        }

        completion = completion;
      }

    }

  }

  var finishResults = (() => {var _self = (results) => {
  return AO__CreateArrayFromList(results);
}
; return _self;})();
  return AO__IteratorZip(iters, mode, padding, finishResults);
}
 }).zip,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator, "zipKeyed", {
  value: ({ zipKeyed(iterables) {
  var options = arguments.length > 1 ? arguments[1] : undefined;
  if (!(AO__IsObject(iterables)))
  {
    throw new TypeError;
  }

  options = AO__GetOptionsObject(options);
  var mode = AO__GetStringOption(options, "mode", ENUM__reject, ["shortest", "longest", "strict"], "shortest");
  var paddingOption = undefined;
  if ((mode === "longest"))
  {
    paddingOption = AO__Get(options, "padding");
    if ((!(paddingOption === undefined) && !(AO__IsObject(paddingOption))))
    {
      throw new TypeError;
    }

  }

  var iters = [];
  var padding = [];
  var allKeys = IN__M_OwnPropertyKeys(iterables);
  var keys = [];
  for (var _x0 = 0; _x0 < allKeys.length; _x0++)
  {
    var key = allKeys[_x0];
    try
    {
      var propertyDesc = IN__M_GetOwnProperty(iterables, key);
      var propertyDesc_flag = ENUM__normal;
    }
    catch(_propertyDesc_err)
    {
      propertyDesc = _propertyDesc_err;
      var propertyDesc_flag = ENUM__throw;
    }

    if ((propertyDesc_flag !== ENUM__normal))
    {
      var _x1 = AO__IteratorCloseAll(iters, propertyDesc_flag, propertyDesc);
      return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
    }

    propertyDesc = propertyDesc;
    if ((!(propertyDesc === undefined) && (propertyDesc["Enumerable"] === true)))
    {
      try
      {
        var value = AO__Get(iterables, key);
        var value_flag = ENUM__normal;
      }
      catch(_value_err)
      {
        value = _value_err;
        var value_flag = ENUM__throw;
      }

      if ((value_flag !== ENUM__normal))
      {
        var _x2 = AO__IteratorCloseAll(iters, value_flag, value);
        return (_x2 instanceof IN__ReturnCompletion) ? _x2.value : _x2;
      }

      value = value;
      if (!(value === undefined))
      {
        IN__Append(keys, key)
        try
        {
          var iter = AO__GetIteratorFlattenable(value, ENUM__reject_primitives);
          var iter_flag = ENUM__normal;
        }
        catch(_iter_err)
        {
          iter = _iter_err;
          var iter_flag = ENUM__throw;
        }

        if ((iter_flag !== ENUM__normal))
        {
          var _x3 = AO__IteratorCloseAll(iters, iter_flag, iter);
          return (_x3 instanceof IN__ReturnCompletion) ? _x3.value : _x3;
        }

        iter = iter;
        IN__Append(iters, iter)
      }

    }

  }

  var iterCount = iters.length;
  if ((mode === "longest"))
  {
    if ((paddingOption === undefined))
    {
      var _x4 = iterCount;
      for (var _x5 = 0; _x5 <_x4; _x5++)
      {
        IN__Append(padding, undefined)
      }

    }
    else
    {
      for (var _x6 = 0; _x6 < keys.length; _x6++)
      {
        var key = keys[_x6];
        try
        {
          var value = AO__Get(paddingOption, key);
          var value_flag = ENUM__normal;
        }
        catch(_value_err)
        {
          value = _value_err;
          var value_flag = ENUM__throw;
        }

        if ((value_flag !== ENUM__normal))
        {
          var _x7 = AO__IteratorCloseAll(iters, value_flag, value);
          return (_x7 instanceof IN__ReturnCompletion) ? _x7.value : _x7;
        }

        value = value;
        IN__Append(padding, value)
      }

    }

  }

  var finishResults = (() => {var _self = (results) => {
  var obj = AO__OrdinaryObjectCreate(null);
  for (var i = 0; i <iterCount; i++)
  {
    AO__CreateDataPropertyOrThrow(obj, keys[i], results[i]);
  }

  return obj;
}
; return _self;})();
  return AO__IteratorZip(iters, mode, padding, finishResults);
}
 }).zipKeyed,
  writable: true,
  enumerable: false,
  configurable: true,
});

(function () {
  var tmpGetter = function () {
  return Iterator;
}
;
  Object.defineProperty(tmpGetter, "name", {
    value: "get constructor",
    writable: false,
    enumerable: false,
    configurable: true,
  });
  Object.defineProperty(Iterator.prototype, "constructor", {
    get: tmpGetter,
    enumerable: false,
    configurable: true,
  });
})();

(function () {
  var tmpGetter = function () {
  return "Iterator";
}
;
  Object.defineProperty(tmpGetter, "name", {
    value: "get [Symbol.toStringTag]",
    writable: false,
    enumerable: false,
    configurable: true,
  });
  Object.defineProperty(Iterator.prototype, Symbol.toStringTag, {
    get: tmpGetter,
    enumerable: false,
    configurable: true,
  });
})();

(function () {
  var tmpSetter = function (v) {
  AO__SetterThatIgnoresPrototypeProperties(this, Iterator.prototype, "constructor", v);
  return undefined;
}
;
  Object.defineProperty(tmpSetter, "name", {
    value: "set constructor",
    writable: false,
    enumerable: false,
    configurable: true,
  });
  Object.defineProperty(Iterator.prototype, "constructor", {
    set: tmpSetter,
    enumerable: false,
    configurable: true,
  });
})();

(function () {
  var tmpSetter = function (v) {
  AO__SetterThatIgnoresPrototypeProperties(this, Iterator.prototype, SYMBOL__toStringTag, v);
  return undefined;
}
;
  Object.defineProperty(tmpSetter, "name", {
    value: "set [Symbol.toStringTag]",
    writable: false,
    enumerable: false,
    configurable: true,
  });
  Object.defineProperty(Iterator.prototype, Symbol.toStringTag, {
    set: tmpSetter,
    enumerable: false,
    configurable: true,
  });
})();
