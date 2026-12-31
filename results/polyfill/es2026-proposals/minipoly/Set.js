"use strict";

var AO__Call = require("./abstract/Call");
var AO__CanonicalizeKeyedCollectionKey = require("./abstract/CanonicalizeKeyedCollectionKey");
var AO__CreateSetIterator = require("./abstract/CreateSetIterator");
var AO__Get = require("./abstract/Get");
var AO__GetIterator = require("./abstract/GetIterator");
var AO__GetIteratorFromMethod = require("./abstract/GetIteratorFromMethod");
var AO__GetSetRecord = require("./abstract/GetSetRecord");
var AO__IsCallable = require("./abstract/manual/IsCallable");
var AO__IteratorClose = require("./abstract/IteratorClose");
var AO__IteratorStepValue = require("./abstract/IteratorStepValue");
var AO__OrdinaryCreateFromConstructor = require("./abstract/manual/OrdinaryCreateFromConstructor");
var AO__OrdinaryObjectCreate = require("./abstract/manual/OrdinaryObjectCreate");
var AO__SameValue = require("./abstract/manual/SameValue");
var AO__SetDataHas = require("./abstract/SetDataHas");
var AO__SetDataIndex = require("./abstract/SetDataIndex");
var AO__SetDataSize = require("./abstract/SetDataSize");
var AO__ToBoolean = require("./abstract/manual/ToBoolean");
var ENUM__done = require("./internal/Enum")("done");
var ENUM__empty = require("./internal/Enum")("empty");
var ENUM__key_value = require("./internal/Enum")("key+value");
var ENUM__normal = require("./internal/Enum")("normal");
var ENUM__not_found = require("./internal/Enum")("not-found");
var ENUM__not_started = require("./internal/Enum")("not-started");
var ENUM__sync = require("./internal/Enum")("sync");
var ENUM__throw = require("./internal/Enum")("throw");
var ENUM__unused = require("./internal/Enum")("unused");
var ENUM__value = require("./internal/Enum")("value");
var IN__Append = require("./internal/Append");
var IN__Global = require("./internal/Global");
var IN__Replace = require("./internal/Replace");
var IN__ReturnCompletion = require("./internal/ReturnCompletion");
var IN__SlotsOf = require("./internal/SlotsOf");
var IN__ThrowTypeError = require("./internal/ThrowTypeError");

var Set = class Set extends Object { constructor() {
  var iterable = arguments.length > 0 ? arguments[0] : undefined;
  if ((new.target === undefined))
  {
    throw new TypeError;
  }

  var set = AO__OrdinaryCreateFromConstructor(new.target, "%Set.prototype%", ["SetData"]);
  IN__SlotsOf(set)["SetData"] = [];
  if (((iterable === undefined || iterable === null)))
  {
    return set;
  }

  var adder = AO__Get(set, "add");
  if ((AO__IsCallable(adder) === false))
  {
    throw new TypeError;
  }

  var iteratorRecord = AO__GetIterator(iterable, ENUM__sync);
  while (true)
  {
    var next = AO__IteratorStepValue(iteratorRecord);
    if ((next === ENUM__done))
    {
      return set;
    }

    try
    {
      var status = AO__Call(adder, set, [next]);
      var status_flag = ENUM__normal;
    }
    catch(_status_err)
    {
      status = _status_err;
      var status_flag = ENUM__throw;
    }

    if ((status_flag !== ENUM__normal))
    {
      var _x0 = AO__IteratorClose(iteratorRecord, status_flag, status);
      return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
    }

    status = status;
  }

}
 };

Object.setPrototypeOf(Set, Function.prototype);

Object.defineProperty(IN__Global, "Set", {
  value: Set,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set, "name", {
  value: "Set",
  writable: false,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set.prototype, "constructor", {
  value: Set,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set.prototype, "add", {
  value: ({ add(value) {
  var S = this;
  ("SetData" in IN__SlotsOf(S, true) || IN__ThrowTypeError());
  value = AO__CanonicalizeKeyedCollectionKey(value);
  for (var _x0 = 0; _x0 < IN__SlotsOf(S)["SetData"].length; _x0++)
  {
    var e = IN__SlotsOf(S)["SetData"][_x0];
    if ((!(e === ENUM__empty) && (AO__SameValue(e, value) === true)))
    {
      return S;
    }

  }

  IN__Append(IN__SlotsOf(S)["SetData"], value);
  return S;
}
 }).add,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set.prototype, "clear", {
  value: ({ clear() {
  var S = this;
  ("SetData" in IN__SlotsOf(S, true) || IN__ThrowTypeError());
  for (var _x0 = 0; _x0 < IN__SlotsOf(S)["SetData"].length; _x0++)
  {
    var e = IN__SlotsOf(S)["SetData"][_x0];
    IN__Replace(IN__SlotsOf(S)["SetData"], e, ENUM__empty);
  }

  return undefined;
}
 }).clear,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set.prototype, "delete", {
  value: ({ delete(value) {
  var S = this;
  ("SetData" in IN__SlotsOf(S, true) || IN__ThrowTypeError());
  value = AO__CanonicalizeKeyedCollectionKey(value);
  for (var _x0 = 0; _x0 < IN__SlotsOf(S)["SetData"].length; _x0++)
  {
    var e = IN__SlotsOf(S)["SetData"][_x0];
    if ((!(e === ENUM__empty) && (AO__SameValue(e, value) === true)))
    {
      IN__Replace(IN__SlotsOf(S)["SetData"], e, ENUM__empty);
      return true;
    }

  }

  return false;
}
 }).delete,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set.prototype, "difference", {
  value: ({ difference(other) {
  var O = this;
  ("SetData" in IN__SlotsOf(O, true) || IN__ThrowTypeError());
  var otherRec = AO__GetSetRecord(other);
  var resultSetData = IN__SlotsOf(O)["SetData"].slice();
  if ((AO__SetDataSize(IN__SlotsOf(O)["SetData"]) <= otherRec["Size"]))
  {
    var thisSize = IN__SlotsOf(O)["SetData"].length;
    var index = 0;
    while ((index < thisSize))
    {
      var e = resultSetData[index];
      if (!(e === ENUM__empty))
      {
        var inOther = AO__ToBoolean(AO__Call(otherRec["Has"], otherRec["SetObject"], [e]));
        if ((inOther === true))
        {
          resultSetData[index] = ENUM__empty;
        }

      }

      index = (index + 1);
    }

  }
  else
  {
    var keysIter = AO__GetIteratorFromMethod(otherRec["SetObject"], otherRec["Keys"]);
    var next = ENUM__not_started;
    while (!(next === ENUM__done))
    {
      next = AO__IteratorStepValue(keysIter);
      if (!(next === ENUM__done))
      {
        next = AO__CanonicalizeKeyedCollectionKey(next);
        var valueIndex = AO__SetDataIndex(resultSetData, next);
        if (!(valueIndex === ENUM__not_found))
        {
          resultSetData[valueIndex] = ENUM__empty;
        }

      }

    }

  }

  var result = AO__OrdinaryObjectCreate(Set.prototype, ["SetData"]);
  IN__SlotsOf(result)["SetData"] = resultSetData;
  return result;
}
 }).difference,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set.prototype, "entries", {
  value: ({ entries() {
  var S = this;
  return AO__CreateSetIterator(S, ENUM__key_value);
}
 }).entries,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set.prototype, "forEach", {
  value: ({ forEach(callback) {
  var thisArg = arguments.length > 1 ? arguments[1] : undefined;
  var S = this;
  ("SetData" in IN__SlotsOf(S, true) || IN__ThrowTypeError());
  if ((AO__IsCallable(callback) === false))
  {
    throw new TypeError;
  }

  var entries = IN__SlotsOf(S)["SetData"];
  var numEntries = entries.length;
  var index = 0;
  while ((index < numEntries))
  {
    var e = entries[index];
    index = (index + 1);
    if (!(e === ENUM__empty))
    {
      AO__Call(callback, thisArg, [e, e, S]);
      numEntries = entries.length;
    }

  }

  return undefined;
}
 }).forEach,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set.prototype, "has", {
  value: ({ has(value) {
  var S = this;
  ("SetData" in IN__SlotsOf(S, true) || IN__ThrowTypeError());
  value = AO__CanonicalizeKeyedCollectionKey(value);
  for (var _x0 = 0; _x0 < IN__SlotsOf(S)["SetData"].length; _x0++)
  {
    var e = IN__SlotsOf(S)["SetData"][_x0];
    if ((!(e === ENUM__empty) && (AO__SameValue(e, value) === true)))
    {
      return true;
    }

  }

  return false;
}
 }).has,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set.prototype, "intersection", {
  value: ({ intersection(other) {
  var O = this;
  ("SetData" in IN__SlotsOf(O, true) || IN__ThrowTypeError());
  var otherRec = AO__GetSetRecord(other);
  var resultSetData = [];
  if ((AO__SetDataSize(IN__SlotsOf(O)["SetData"]) <= otherRec["Size"]))
  {
    var thisSize = IN__SlotsOf(O)["SetData"].length;
    var index = 0;
    while ((index < thisSize))
    {
      var _slot1 = IN__SlotsOf(O)["SetData"];
      var e = _slot1[index];
      index = (index + 1);
      if (!(e === ENUM__empty))
      {
        var inOther = AO__ToBoolean(AO__Call(otherRec["Has"], otherRec["SetObject"], [e]));
        if ((inOther === true))
        {
          if ((AO__SetDataHas(resultSetData, e) === false))
          {
            IN__Append(resultSetData, e)
          }

        }

        thisSize = IN__SlotsOf(O)["SetData"].length;
      }

    }

  }
  else
  {
    var keysIter = AO__GetIteratorFromMethod(otherRec["SetObject"], otherRec["Keys"]);
    var next = ENUM__not_started;
    while (!(next === ENUM__done))
    {
      next = AO__IteratorStepValue(keysIter);
      if (!(next === ENUM__done))
      {
        next = AO__CanonicalizeKeyedCollectionKey(next);
        var inThis = AO__SetDataHas(IN__SlotsOf(O)["SetData"], next);
        if ((inThis === true))
        {
          if ((AO__SetDataHas(resultSetData, next) === false))
          {
            IN__Append(resultSetData, next)
          }

        }

      }

    }

  }

  var result = AO__OrdinaryObjectCreate(Set.prototype, ["SetData"]);
  IN__SlotsOf(result)["SetData"] = resultSetData;
  return result;
}
 }).intersection,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set.prototype, "isDisjointFrom", {
  value: ({ isDisjointFrom(other) {
  var O = this;
  ("SetData" in IN__SlotsOf(O, true) || IN__ThrowTypeError());
  var otherRec = AO__GetSetRecord(other);
  if ((AO__SetDataSize(IN__SlotsOf(O)["SetData"]) <= otherRec["Size"]))
  {
    var thisSize = IN__SlotsOf(O)["SetData"].length;
    var index = 0;
    while ((index < thisSize))
    {
      var _slot1 = IN__SlotsOf(O)["SetData"];
      var e = _slot1[index];
      index = (index + 1);
      if (!(e === ENUM__empty))
      {
        var inOther = AO__ToBoolean(AO__Call(otherRec["Has"], otherRec["SetObject"], [e]));
        if ((inOther === true))
        {
          return false;
        }

        thisSize = IN__SlotsOf(O)["SetData"].length;
      }

    }

  }
  else
  {
    var keysIter = AO__GetIteratorFromMethod(otherRec["SetObject"], otherRec["Keys"]);
    var next = ENUM__not_started;
    while (!(next === ENUM__done))
    {
      next = AO__IteratorStepValue(keysIter);
      if (!(next === ENUM__done))
      {
        if ((AO__SetDataHas(IN__SlotsOf(O)["SetData"], next) === true))
        {
          var _ret1 = AO__IteratorClose(keysIter, ENUM__normal, ENUM__unused);
          if (_ret1 instanceof IN__ReturnCompletion) return _ret1.value;
          return false;
        }

      }

    }

  }

  return true;
}
 }).isDisjointFrom,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set.prototype, "isSubsetOf", {
  value: ({ isSubsetOf(other) {
  var O = this;
  ("SetData" in IN__SlotsOf(O, true) || IN__ThrowTypeError());
  var otherRec = AO__GetSetRecord(other);
  if ((AO__SetDataSize(IN__SlotsOf(O)["SetData"]) > otherRec["Size"]))
  {
    return false;
  }

  var thisSize = IN__SlotsOf(O)["SetData"].length;
  var index = 0;
  while ((index < thisSize))
  {
    var _slot1 = IN__SlotsOf(O)["SetData"];
    var e = _slot1[index];
    index = (index + 1);
    if (!(e === ENUM__empty))
    {
      var inOther = AO__ToBoolean(AO__Call(otherRec["Has"], otherRec["SetObject"], [e]));
      if ((inOther === false))
      {
        return false;
      }

      thisSize = IN__SlotsOf(O)["SetData"].length;
    }

  }

  return true;
}
 }).isSubsetOf,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set.prototype, "isSupersetOf", {
  value: ({ isSupersetOf(other) {
  var O = this;
  ("SetData" in IN__SlotsOf(O, true) || IN__ThrowTypeError());
  var otherRec = AO__GetSetRecord(other);
  if ((AO__SetDataSize(IN__SlotsOf(O)["SetData"]) < otherRec["Size"]))
  {
    return false;
  }

  var keysIter = AO__GetIteratorFromMethod(otherRec["SetObject"], otherRec["Keys"]);
  var next = ENUM__not_started;
  while (!(next === ENUM__done))
  {
    next = AO__IteratorStepValue(keysIter);
    if (!(next === ENUM__done))
    {
      if ((AO__SetDataHas(IN__SlotsOf(O)["SetData"], next) === false))
      {
        var _ret1 = AO__IteratorClose(keysIter, ENUM__normal, ENUM__unused);
        if (_ret1 instanceof IN__ReturnCompletion) return _ret1.value;
        return false;
      }

    }

  }

  return true;
}
 }).isSupersetOf,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set.prototype, "symmetricDifference", {
  value: ({ symmetricDifference(other) {
  var O = this;
  ("SetData" in IN__SlotsOf(O, true) || IN__ThrowTypeError());
  var otherRec = AO__GetSetRecord(other);
  var keysIter = AO__GetIteratorFromMethod(otherRec["SetObject"], otherRec["Keys"]);
  var resultSetData = IN__SlotsOf(O)["SetData"].slice();
  var next = ENUM__not_started;
  while (!(next === ENUM__done))
  {
    next = AO__IteratorStepValue(keysIter);
    if (!(next === ENUM__done))
    {
      next = AO__CanonicalizeKeyedCollectionKey(next);
      var resultIndex = AO__SetDataIndex(resultSetData, next);
      if ((resultIndex === ENUM__not_found))
      {
        var alreadyInResult = false;
      }
      else
      {
        var alreadyInResult = true;
      }

      if ((AO__SetDataHas(IN__SlotsOf(O)["SetData"], next) === true))
      {
        if ((alreadyInResult === true))
        {
          resultSetData[resultIndex] = ENUM__empty;
        }

      }
      else
      {
        if ((alreadyInResult === false))
        {
          IN__Append(resultSetData, next)
        }

      }

    }

  }

  var result = AO__OrdinaryObjectCreate(Set.prototype, ["SetData"]);
  IN__SlotsOf(result)["SetData"] = resultSetData;
  return result;
}
 }).symmetricDifference,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set.prototype, "union", {
  value: ({ union(other) {
  var O = this;
  ("SetData" in IN__SlotsOf(O, true) || IN__ThrowTypeError());
  var otherRec = AO__GetSetRecord(other);
  var keysIter = AO__GetIteratorFromMethod(otherRec["SetObject"], otherRec["Keys"]);
  var resultSetData = IN__SlotsOf(O)["SetData"].slice();
  var next = ENUM__not_started;
  while (!(next === ENUM__done))
  {
    next = AO__IteratorStepValue(keysIter);
    if (!(next === ENUM__done))
    {
      next = AO__CanonicalizeKeyedCollectionKey(next);
      if ((AO__SetDataHas(resultSetData, next) === false))
      {
        IN__Append(resultSetData, next)
      }

    }

  }

  var result = AO__OrdinaryObjectCreate(Set.prototype, ["SetData"]);
  IN__SlotsOf(result)["SetData"] = resultSetData;
  return result;
}
 }).union,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set.prototype, "values", {
  value: ({ values() {
  var S = this;
  return AO__CreateSetIterator(S, ENUM__value);
}
 }).values,
  writable: true,
  enumerable: false,
  configurable: true,
});

(function () {
  var tmpGetter = function () {
  var S = this;
  ("SetData" in IN__SlotsOf(S, true) || IN__ThrowTypeError());
  var size = AO__SetDataSize(IN__SlotsOf(S)["SetData"]);
  return size;
}
;
  Object.defineProperty(tmpGetter, "name", {
    value: "get size",
    writable: false,
    enumerable: false,
    configurable: true,
  });
  Object.defineProperty(Set.prototype, "size", {
    get: tmpGetter,
    enumerable: false,
    configurable: true,
  });
})();

(function () {
  var tmpGetter = function () {
  return this;
}
;
  Object.defineProperty(tmpGetter, "name", {
    value: "get [Symbol.species]",
    writable: false,
    enumerable: false,
    configurable: true,
  });
  Object.defineProperty(Set, Symbol.species, {
    get: tmpGetter,
    enumerable: false,
    configurable: true,
  });
})();

Object.defineProperty(Set.prototype, "keys", {
  value: Set.prototype.values,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set.prototype, Symbol.iterator, {
  value: Set.prototype.values,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Set.prototype, Symbol.toStringTag, {
  value: "Set",
  writable: false,
  enumerable: false,
  configurable: true,
});
