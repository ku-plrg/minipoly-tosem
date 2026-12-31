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
var AO__ToBoolean = require("./abstract/manual/ToBoolean");
var ENUM__done = require("./internal/Enum")("done");
var ENUM__empty = require("./internal/Enum")("empty");
var ENUM__key_value = require("./internal/Enum")("key+value");
var ENUM__normal = require("./internal/Enum")("normal");
var ENUM__not_started = require("./internal/Enum")("not-started");
var ENUM__sync = require("./internal/Enum")("sync");
var ENUM__throw = require("./internal/Enum")("throw");
var ENUM__unused = require("./internal/Enum")("unused");
var ENUM__value = require("./internal/Enum")("value");
var IN__Global = require("./internal/Global");
var IN__ReturnCompletion = require("./internal/ReturnCompletion");
var IN__SetDataClear = require("./internal/SetDataClear");
var IN__SetDataCopy = require("./internal/SetDataCopy");
var IN__SetDataCreate = require("./internal/SetDataCreate");
var IN__SetDataFind = require("./internal/SetDataFind");
var IN__SetDataHas = require("./internal/SetDataHas");
var IN__SetDataInsert = require("./internal/SetDataInsert");
var IN__SetDataIterate = require("./internal/SetDataIterate");
var IN__SetDataRemove = require("./internal/SetDataRemove");
var IN__SetDataSize = require("./internal/SetDataSize");
var IN__SlotsOf = require("./internal/SlotsOf");
var IN__ThrowTypeError = require("./internal/ThrowTypeError");

var Set = class Set extends Object { constructor() {
  var iterable = arguments.length > 0 ? arguments[0] : undefined;
  if ((new.target === undefined))
  {
    throw new TypeError;
  }

  var set = AO__OrdinaryCreateFromConstructor(new.target, "%Set.prototype%", ["SetData"]);
  IN__SlotsOf(set)["SetData"] = IN__SetDataCreate();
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
  var node0 = IN__SetDataFind(IN__SlotsOf(S)["SetData"], value);
  if (!(node0 === undefined))
  {
    return S;
  }

  IN__SetDataInsert(IN__SlotsOf(S)["SetData"], value);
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
  IN__SetDataClear(IN__SlotsOf(S)["SetData"]);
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
  var node1 = IN__SetDataFind(IN__SlotsOf(S)["SetData"], value);
  if (!(node1 === undefined))
  {
    IN__SetDataRemove(IN__SlotsOf(S)["SetData"], node1);
    return true;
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
  var resultSetData = IN__SetDataCopy(IN__SlotsOf(O)["SetData"]);
  if ((IN__SetDataSize(IN__SlotsOf(O)["SetData"]) <= otherRec["Size"]))
  {
    var thisSize = IN__SlotsOf(O)["SetData"].length;
    var index = 0;
    index = IN__SetDataIterate(resultSetData, undefined);
    while (!(index === undefined))
    {
      var e = index["value"];
      if (!(e === ENUM__empty))
      {
        var inOther = AO__ToBoolean(AO__Call(otherRec["Has"], otherRec["SetObject"], [e]));
        if ((inOther === true))
        {
          IN__SetDataRemove(resultSetData, index);
        }

      }

      index = IN__SetDataIterate(resultSetData, index);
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
        var valueIndex = IN__SetDataFind(resultSetData, next);
        if (!(valueIndex === undefined))
        {
          IN__SetDataRemove(resultSetData, valueIndex);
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
  index = IN__SetDataIterate(entries, undefined);
  while (!(index === undefined))
  {
    var e = index["value"];
    if (!(e === ENUM__empty))
    {
      AO__Call(callback, thisArg, [e, e, S]);
    }

    index = IN__SetDataIterate(entries, index);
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
  var node2 = IN__SetDataFind(IN__SlotsOf(S)["SetData"], value);
  if (!(node2 === undefined))
  {
    return true;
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
  var resultSetData = IN__SetDataCreate();
  if ((IN__SetDataSize(IN__SlotsOf(O)["SetData"]) <= otherRec["Size"]))
  {
    var thisSize = IN__SlotsOf(O)["SetData"].length;
    var index = 0;
    index = IN__SetDataIterate(IN__SlotsOf(O)["SetData"], undefined);
    while (!(index === undefined))
    {
      var e = index["value"];
      if (!(e === ENUM__empty))
      {
        var inOther = AO__ToBoolean(AO__Call(otherRec["Has"], otherRec["SetObject"], [e]));
        if ((inOther === true))
        {
          IN__SetDataInsert(resultSetData, e);
        }

      }

      index = IN__SetDataIterate(IN__SlotsOf(O)["SetData"], index);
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
        var inThis = IN__SetDataHas(IN__SlotsOf(O)["SetData"], next);
        if ((inThis === true))
        {
          IN__SetDataInsert(resultSetData, next);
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
  if ((IN__SetDataSize(IN__SlotsOf(O)["SetData"]) <= otherRec["Size"]))
  {
    var thisSize = IN__SlotsOf(O)["SetData"].length;
    var index = 0;
    index = IN__SetDataIterate(IN__SlotsOf(O)["SetData"], undefined);
    while (!(index === undefined))
    {
      var e = index["value"];
      if (!(e === ENUM__empty))
      {
        var inOther = AO__ToBoolean(AO__Call(otherRec["Has"], otherRec["SetObject"], [e]));
        if ((inOther === true))
        {
          return false;
        }

      }

      index = IN__SetDataIterate(IN__SlotsOf(O)["SetData"], index);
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
        if ((IN__SetDataHas(IN__SlotsOf(O)["SetData"], next) === true))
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
  if ((IN__SetDataSize(IN__SlotsOf(O)["SetData"]) > otherRec["Size"]))
  {
    return false;
  }

  var thisSize = IN__SlotsOf(O)["SetData"].length;
  var index = 0;
  index = IN__SetDataIterate(IN__SlotsOf(O)["SetData"], undefined);
  while (!(index === undefined))
  {
    var e = index["value"];
    if (!(e === ENUM__empty))
    {
      var inOther = AO__ToBoolean(AO__Call(otherRec["Has"], otherRec["SetObject"], [e]));
      if ((inOther === false))
      {
        return false;
      }

    }

    index = IN__SetDataIterate(IN__SlotsOf(O)["SetData"], index);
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
  if ((IN__SetDataSize(IN__SlotsOf(O)["SetData"]) < otherRec["Size"]))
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
      if ((IN__SetDataHas(IN__SlotsOf(O)["SetData"], next) === false))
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
  var resultSetData = IN__SetDataCopy(IN__SlotsOf(O)["SetData"]);
  var next = ENUM__not_started;
  while (!(next === ENUM__done))
  {
    next = AO__IteratorStepValue(keysIter);
    if (!(next === ENUM__done))
    {
      next = AO__CanonicalizeKeyedCollectionKey(next);
      var resultIndex = IN__SetDataFind(resultSetData, next);
      if ((resultIndex === undefined))
      {
        var alreadyInResult = false;
      }
      else
      {
        var alreadyInResult = true;
      }

      if ((IN__SetDataHas(IN__SlotsOf(O)["SetData"], next) === true))
      {
        if ((alreadyInResult === true))
        {
          IN__SetDataRemove(resultSetData, resultIndex);
        }

      }
      else
      {
        if ((alreadyInResult === false))
        {
          IN__SetDataInsert(resultSetData, next);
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
  var resultSetData = IN__SetDataCopy(IN__SlotsOf(O)["SetData"]);
  var next = ENUM__not_started;
  while (!(next === ENUM__done))
  {
    next = AO__IteratorStepValue(keysIter);
    if (!(next === ENUM__done))
    {
      next = AO__CanonicalizeKeyedCollectionKey(next);
      IN__SetDataInsert(resultSetData, next);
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
  var size = IN__SetDataSize(IN__SlotsOf(S)["SetData"]);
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
