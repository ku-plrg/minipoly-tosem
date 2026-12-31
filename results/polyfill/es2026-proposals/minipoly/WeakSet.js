"use strict";

var AO__Call = require("./abstract/Call");
var AO__CanBeHeldWeakly = require("./abstract/manual/CanBeHeldWeakly");
var AO__Get = require("./abstract/Get");
var AO__GetIterator = require("./abstract/GetIterator");
var AO__IsCallable = require("./abstract/manual/IsCallable");
var AO__IteratorClose = require("./abstract/IteratorClose");
var AO__IteratorStepValue = require("./abstract/IteratorStepValue");
var AO__OrdinaryCreateFromConstructor = require("./abstract/manual/OrdinaryCreateFromConstructor");
var AO__SameValue = require("./abstract/manual/SameValue");
var ENUM__done = require("./internal/Enum")("done");
var ENUM__empty = require("./internal/Enum")("empty");
var ENUM__normal = require("./internal/Enum")("normal");
var ENUM__sync = require("./internal/Enum")("sync");
var ENUM__throw = require("./internal/Enum")("throw");
var IN__Append = require("./internal/Append");
var IN__Global = require("./internal/Global");
var IN__Replace = require("./internal/Replace");
var IN__ReturnCompletion = require("./internal/ReturnCompletion");
var IN__SlotsOf = require("./internal/SlotsOf");
var IN__ThrowTypeError = require("./internal/ThrowTypeError");

var WeakSet = class WeakSet extends Object { constructor() {
  var iterable = arguments.length > 0 ? arguments[0] : undefined;
  if ((new.target === undefined))
  {
    throw new TypeError;
  }

  var set = AO__OrdinaryCreateFromConstructor(new.target, "%WeakSet.prototype%", ["WeakSetData"]);
  IN__SlotsOf(set)["WeakSetData"] = [];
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

Object.setPrototypeOf(WeakSet, Function.prototype);

Object.defineProperty(IN__Global, "WeakSet", {
  value: WeakSet,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(WeakSet, "name", {
  value: "WeakSet",
  writable: false,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(WeakSet.prototype, "constructor", {
  value: WeakSet,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(WeakSet.prototype, "add", {
  value: ({ add(value) {
  var S = this;
  ("WeakSetData" in IN__SlotsOf(S, true) || IN__ThrowTypeError());
  if ((AO__CanBeHeldWeakly(value) === false))
  {
    throw new TypeError;
  }

  for (var _x0 = 0; _x0 < IN__SlotsOf(S)["WeakSetData"].length; _x0++)
  {
    var e = IN__SlotsOf(S)["WeakSetData"][_x0];
    if ((!(e === ENUM__empty) && (AO__SameValue(e, value) === true)))
    {
      return S;
    }

  }

  IN__Append(IN__SlotsOf(S)["WeakSetData"], value);
  return S;
}
 }).add,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(WeakSet.prototype, "delete", {
  value: ({ delete(value) {
  var S = this;
  ("WeakSetData" in IN__SlotsOf(S, true) || IN__ThrowTypeError());
  if ((AO__CanBeHeldWeakly(value) === false))
  {
    return false;
  }

  for (var _x0 = 0; _x0 < IN__SlotsOf(S)["WeakSetData"].length; _x0++)
  {
    var e = IN__SlotsOf(S)["WeakSetData"][_x0];
    if ((!(e === ENUM__empty) && (AO__SameValue(e, value) === true)))
    {
      IN__Replace(IN__SlotsOf(S)["WeakSetData"], e, ENUM__empty);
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

Object.defineProperty(WeakSet.prototype, "has", {
  value: ({ has(value) {
  var S = this;
  ("WeakSetData" in IN__SlotsOf(S, true) || IN__ThrowTypeError());
  if ((AO__CanBeHeldWeakly(value) === false))
  {
    return false;
  }

  for (var _x0 = 0; _x0 < IN__SlotsOf(S)["WeakSetData"].length; _x0++)
  {
    var e = IN__SlotsOf(S)["WeakSetData"][_x0];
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

Object.defineProperty(WeakSet.prototype, Symbol.toStringTag, {
  value: "WeakSet",
  writable: false,
  enumerable: false,
  configurable: true,
});
