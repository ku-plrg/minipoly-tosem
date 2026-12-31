"use strict";

var AO__Call = require("./abstract/Call");
var AO__CreateBuiltinFunction = require("./abstract/manual/CreateBuiltinFunction");
var AO__CreateDataPropertyOrThrow = require("./abstract/CreateDataPropertyOrThrow");
var AO__CreateResolvingFunctions = require("./abstract/CreateResolvingFunctions");
var AO__GetIterator = require("./abstract/GetIterator");
var AO__GetPromiseResolve = require("./abstract/GetPromiseResolve");
var AO__Invoke = require("./abstract/Invoke");
var AO__IsCallable = require("./abstract/manual/IsCallable");
var AO__IsObject = require("./abstract/manual/IsObject");
var AO__IsPromise = require("./abstract/IsPromise");
var AO__IteratorClose = require("./abstract/IteratorClose");
var AO__NewPromiseCapability = require("./abstract/NewPromiseCapability");
var AO__OrdinaryCreateFromConstructor = require("./abstract/manual/OrdinaryCreateFromConstructor");
var AO__OrdinaryObjectCreate = require("./abstract/manual/OrdinaryObjectCreate");
var AO__PerformPromiseAll = require("./abstract/PerformPromiseAll");
var AO__PerformPromiseAllKeyed = require("./abstract/PerformPromiseAllKeyed");
var AO__PerformPromiseAllSettled = require("./abstract/PerformPromiseAllSettled");
var AO__PerformPromiseAny = require("./abstract/PerformPromiseAny");
var AO__PerformPromiseRace = require("./abstract/PerformPromiseRace");
var AO__PerformPromiseThen = require("./abstract/PerformPromiseThen");
var AO__PromiseResolve = require("./abstract/PromiseResolve");
var AO__SpeciesConstructor = require("./abstract/SpeciesConstructor");
var ENUM__all = require("./internal/Enum")("all");
var ENUM__all_settled = require("./internal/Enum")("all-settled");
var ENUM__empty = require("./internal/Enum")("empty");
var ENUM__normal = require("./internal/Enum")("normal");
var ENUM__pending = require("./internal/Enum")("pending");
var ENUM__return = require("./internal/Enum")("return");
var ENUM__sync = require("./internal/Enum")("sync");
var ENUM__throw = require("./internal/Enum")("throw");
var IN__Global = require("./internal/Global");
var IN__ReturnCompletion = require("./internal/ReturnCompletion");
var IN__SlotsOf = require("./internal/SlotsOf");

var Promise = class Promise extends Object { constructor(executor) {
  if ((new.target === undefined))
  {
    throw new TypeError;
  }

  if ((AO__IsCallable(executor) === false))
  {
    throw new TypeError;
  }

  var promise = AO__OrdinaryCreateFromConstructor(new.target, "%Promise.prototype%", ["PromiseState", "PromiseResult", "PromiseFulfillReactions", "PromiseRejectReactions", "PromiseIsHandled"]);
  IN__SlotsOf(promise)["PromiseState"] = ENUM__pending;
  IN__SlotsOf(promise)["PromiseResult"] = ENUM__empty;
  IN__SlotsOf(promise)["PromiseFulfillReactions"] = [];
  IN__SlotsOf(promise)["PromiseRejectReactions"] = [];
  IN__SlotsOf(promise)["PromiseIsHandled"] = false;
  var resolvingFunctions = AO__CreateResolvingFunctions(promise);
  try
  {
    var completion = AO__Call(executor, undefined, [resolvingFunctions["Resolve"], resolvingFunctions["Reject"]]);
    var completion_flag = ENUM__normal;
  }
  catch(_completion_err)
  {
    completion = _completion_err;
    var completion_flag = ENUM__throw;
  }

  if ((completion_flag !== ENUM__normal))
  {
    AO__Call(resolvingFunctions["Reject"], undefined, [completion]);
  }

  return promise;
}
 };

Object.setPrototypeOf(Promise, Function.prototype);

Object.defineProperty(IN__Global, "Promise", {
  value: Promise,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Promise, "name", {
  value: "Promise",
  writable: false,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Promise.prototype, "constructor", {
  value: Promise,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Promise, "all", {
  value: ({ all(iterable) {
  var C = this;
  var promiseCapability = AO__NewPromiseCapability(C);
  try
  {
    var promiseResolve = AO__GetPromiseResolve(C);
    var promiseResolve_flag = ENUM__normal;
  }
  catch(_promiseResolve_err)
  {
    promiseResolve = _promiseResolve_err;
    var promiseResolve_flag = ENUM__throw;
  }

  if ((promiseResolve_flag !== ENUM__normal))
  {
    AO__Call(promiseCapability["Reject"], undefined, [promiseResolve]);
    return promiseCapability["Promise"];
  }

  promiseResolve = promiseResolve;
  try
  {
    var iteratorRecord = AO__GetIterator(iterable, ENUM__sync);
    var iteratorRecord_flag = ENUM__normal;
  }
  catch(_iteratorRecord_err)
  {
    iteratorRecord = _iteratorRecord_err;
    var iteratorRecord_flag = ENUM__throw;
  }

  if ((iteratorRecord_flag !== ENUM__normal))
  {
    AO__Call(promiseCapability["Reject"], undefined, [iteratorRecord]);
    return promiseCapability["Promise"];
  }

  iteratorRecord = iteratorRecord;
  try
  {
    var result = AO__PerformPromiseAll(iteratorRecord, C, promiseCapability, promiseResolve);
    var result_flag = ENUM__normal;
  }
  catch(_result_err)
  {
    result = _result_err;
    var result_flag = ENUM__throw;
  }

  if ((result_flag !== ENUM__normal))
  {
    if ((iteratorRecord["Done"] === false))
    {
      try
      {
        result = AO__IteratorClose(iteratorRecord, result_flag, result);
        var result_flag = ENUM__normal;
        if (result instanceof IN__ReturnCompletion) { result_flag = ENUM__return; result = result.value; }
      }
      catch(_result_err)
      {
        result = _result_err;
        var result_flag = ENUM__throw;
      }

    }

    if ((result_flag !== ENUM__normal))
    {
      AO__Call(promiseCapability["Reject"], undefined, [result]);
      return promiseCapability["Promise"];
    }

    result = result;
  }

  return result;
}
 }).all,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Promise, "allKeyed", {
  value: ({ allKeyed(promises) {
  var ctor = this;
  var promiseCapability = AO__NewPromiseCapability(ctor);
  try
  {
    var promiseResolve = AO__GetPromiseResolve(ctor);
    var promiseResolve_flag = ENUM__normal;
  }
  catch(_promiseResolve_err)
  {
    promiseResolve = _promiseResolve_err;
    var promiseResolve_flag = ENUM__throw;
  }

  if ((promiseResolve_flag !== ENUM__normal))
  {
    AO__Call(promiseCapability["Reject"], undefined, [promiseResolve]);
    return promiseCapability["Promise"];
  }

  promiseResolve = promiseResolve;
  if (!(AO__IsObject(promises)))
  {
    var error = new TypeError();
    AO__Call(promiseCapability["Reject"], undefined, [error]);
    return promiseCapability["Promise"];
  }

  try
  {
    var result = AO__PerformPromiseAllKeyed(ENUM__all, promises, ctor, promiseCapability, promiseResolve);
    var result_flag = ENUM__normal;
  }
  catch(_result_err)
  {
    result = _result_err;
    var result_flag = ENUM__throw;
  }

  if ((result_flag !== ENUM__normal))
  {
    AO__Call(promiseCapability["Reject"], undefined, [result]);
    return promiseCapability["Promise"];
  }

  result = result;
  return promiseCapability["Promise"];
}
 }).allKeyed,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Promise, "allSettled", {
  value: ({ allSettled(iterable) {
  var C = this;
  var promiseCapability = AO__NewPromiseCapability(C);
  try
  {
    var promiseResolve = AO__GetPromiseResolve(C);
    var promiseResolve_flag = ENUM__normal;
  }
  catch(_promiseResolve_err)
  {
    promiseResolve = _promiseResolve_err;
    var promiseResolve_flag = ENUM__throw;
  }

  if ((promiseResolve_flag !== ENUM__normal))
  {
    AO__Call(promiseCapability["Reject"], undefined, [promiseResolve]);
    return promiseCapability["Promise"];
  }

  promiseResolve = promiseResolve;
  try
  {
    var iteratorRecord = AO__GetIterator(iterable, ENUM__sync);
    var iteratorRecord_flag = ENUM__normal;
  }
  catch(_iteratorRecord_err)
  {
    iteratorRecord = _iteratorRecord_err;
    var iteratorRecord_flag = ENUM__throw;
  }

  if ((iteratorRecord_flag !== ENUM__normal))
  {
    AO__Call(promiseCapability["Reject"], undefined, [iteratorRecord]);
    return promiseCapability["Promise"];
  }

  iteratorRecord = iteratorRecord;
  try
  {
    var result = AO__PerformPromiseAllSettled(iteratorRecord, C, promiseCapability, promiseResolve);
    var result_flag = ENUM__normal;
  }
  catch(_result_err)
  {
    result = _result_err;
    var result_flag = ENUM__throw;
  }

  if ((result_flag !== ENUM__normal))
  {
    if ((iteratorRecord["Done"] === false))
    {
      try
      {
        result = AO__IteratorClose(iteratorRecord, result_flag, result);
        var result_flag = ENUM__normal;
        if (result instanceof IN__ReturnCompletion) { result_flag = ENUM__return; result = result.value; }
      }
      catch(_result_err)
      {
        result = _result_err;
        var result_flag = ENUM__throw;
      }

    }

    if ((result_flag !== ENUM__normal))
    {
      AO__Call(promiseCapability["Reject"], undefined, [result]);
      return promiseCapability["Promise"];
    }

    result = result;
  }

  return result;
}
 }).allSettled,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Promise, "allSettledKeyed", {
  value: ({ allSettledKeyed(promises) {
  var ctor = this;
  var promiseCapability = AO__NewPromiseCapability(ctor);
  try
  {
    var promiseResolve = AO__GetPromiseResolve(ctor);
    var promiseResolve_flag = ENUM__normal;
  }
  catch(_promiseResolve_err)
  {
    promiseResolve = _promiseResolve_err;
    var promiseResolve_flag = ENUM__throw;
  }

  if ((promiseResolve_flag !== ENUM__normal))
  {
    AO__Call(promiseCapability["Reject"], undefined, [promiseResolve]);
    return promiseCapability["Promise"];
  }

  promiseResolve = promiseResolve;
  if (!(AO__IsObject(promises)))
  {
    var error = new TypeError();
    AO__Call(promiseCapability["Reject"], undefined, [error]);
    return promiseCapability["Promise"];
  }

  try
  {
    var result = AO__PerformPromiseAllKeyed(ENUM__all_settled, promises, ctor, promiseCapability, promiseResolve);
    var result_flag = ENUM__normal;
  }
  catch(_result_err)
  {
    result = _result_err;
    var result_flag = ENUM__throw;
  }

  if ((result_flag !== ENUM__normal))
  {
    AO__Call(promiseCapability["Reject"], undefined, [result]);
    return promiseCapability["Promise"];
  }

  result = result;
  return promiseCapability["Promise"];
}
 }).allSettledKeyed,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Promise, "any", {
  value: ({ any(iterable) {
  var C = this;
  var promiseCapability = AO__NewPromiseCapability(C);
  try
  {
    var promiseResolve = AO__GetPromiseResolve(C);
    var promiseResolve_flag = ENUM__normal;
  }
  catch(_promiseResolve_err)
  {
    promiseResolve = _promiseResolve_err;
    var promiseResolve_flag = ENUM__throw;
  }

  if ((promiseResolve_flag !== ENUM__normal))
  {
    AO__Call(promiseCapability["Reject"], undefined, [promiseResolve]);
    return promiseCapability["Promise"];
  }

  promiseResolve = promiseResolve;
  try
  {
    var iteratorRecord = AO__GetIterator(iterable, ENUM__sync);
    var iteratorRecord_flag = ENUM__normal;
  }
  catch(_iteratorRecord_err)
  {
    iteratorRecord = _iteratorRecord_err;
    var iteratorRecord_flag = ENUM__throw;
  }

  if ((iteratorRecord_flag !== ENUM__normal))
  {
    AO__Call(promiseCapability["Reject"], undefined, [iteratorRecord]);
    return promiseCapability["Promise"];
  }

  iteratorRecord = iteratorRecord;
  try
  {
    var result = AO__PerformPromiseAny(iteratorRecord, C, promiseCapability, promiseResolve);
    var result_flag = ENUM__normal;
  }
  catch(_result_err)
  {
    result = _result_err;
    var result_flag = ENUM__throw;
  }

  if ((result_flag !== ENUM__normal))
  {
    if ((iteratorRecord["Done"] === false))
    {
      try
      {
        result = AO__IteratorClose(iteratorRecord, result_flag, result);
        var result_flag = ENUM__normal;
        if (result instanceof IN__ReturnCompletion) { result_flag = ENUM__return; result = result.value; }
      }
      catch(_result_err)
      {
        result = _result_err;
        var result_flag = ENUM__throw;
      }

    }

    if ((result_flag !== ENUM__normal))
    {
      AO__Call(promiseCapability["Reject"], undefined, [result]);
      return promiseCapability["Promise"];
    }

    result = result;
  }

  return result;
}
 }).any,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Promise.prototype, "catch", {
  value: ({ catch(onRejected) {
  var promise = this;
  return AO__Invoke(promise, "then", [undefined, onRejected]);
}
 }).catch,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Promise.prototype, "finally", {
  value: ({ finally(onFinally) {
  var promise = this;
  if (!(AO__IsObject(promise)))
  {
    throw new TypeError;
  }

  var C = AO__SpeciesConstructor(promise, Promise);
  if ((AO__IsCallable(onFinally) === false))
  {
    var thenFinally = onFinally;
    var catchFinally = onFinally;
  }
  else
  {
    var thenFinallyClosure = (() => {var _self = (value) => {
  var result = AO__Call(onFinally, undefined);
  var p = AO__PromiseResolve(C, result);
  var returnValue = (() => {var _self = () => {
  return value;
}
; return _self;})();
  var valueThunk = AO__CreateBuiltinFunction(returnValue, 0, "", []);
  return AO__Invoke(p, "then", [valueThunk]);
}
; return _self;})();
    var thenFinally = AO__CreateBuiltinFunction(thenFinallyClosure, 1, "", []);
    var catchFinallyClosure = (() => {var _self = (reason) => {
  var result = AO__Call(onFinally, undefined);
  var p = AO__PromiseResolve(C, result);
  var throwReason = (() => {var _self = () => {
  throw reason;
}
; return _self;})();
  var thrower = AO__CreateBuiltinFunction(throwReason, 0, "", []);
  return AO__Invoke(p, "then", [thrower]);
}
; return _self;})();
    var catchFinally = AO__CreateBuiltinFunction(catchFinallyClosure, 1, "", []);
  }

  return AO__Invoke(promise, "then", [thenFinally, catchFinally]);
}
 }).finally,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Promise.prototype, "then", {
  value: ({ then(onFulfilled, onRejected) {
  var promise = this;
  if ((AO__IsPromise(promise) === false))
  {
    throw new TypeError;
  }

  var C = AO__SpeciesConstructor(promise, Promise);
  var resultCapability = AO__NewPromiseCapability(C);
  return AO__PerformPromiseThen(promise, onFulfilled, onRejected, resultCapability);
}
 }).then,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Promise, "race", {
  value: ({ race(iterable) {
  var C = this;
  var promiseCapability = AO__NewPromiseCapability(C);
  try
  {
    var promiseResolve = AO__GetPromiseResolve(C);
    var promiseResolve_flag = ENUM__normal;
  }
  catch(_promiseResolve_err)
  {
    promiseResolve = _promiseResolve_err;
    var promiseResolve_flag = ENUM__throw;
  }

  if ((promiseResolve_flag !== ENUM__normal))
  {
    AO__Call(promiseCapability["Reject"], undefined, [promiseResolve]);
    return promiseCapability["Promise"];
  }

  promiseResolve = promiseResolve;
  try
  {
    var iteratorRecord = AO__GetIterator(iterable, ENUM__sync);
    var iteratorRecord_flag = ENUM__normal;
  }
  catch(_iteratorRecord_err)
  {
    iteratorRecord = _iteratorRecord_err;
    var iteratorRecord_flag = ENUM__throw;
  }

  if ((iteratorRecord_flag !== ENUM__normal))
  {
    AO__Call(promiseCapability["Reject"], undefined, [iteratorRecord]);
    return promiseCapability["Promise"];
  }

  iteratorRecord = iteratorRecord;
  try
  {
    var result = AO__PerformPromiseRace(iteratorRecord, C, promiseCapability, promiseResolve);
    var result_flag = ENUM__normal;
  }
  catch(_result_err)
  {
    result = _result_err;
    var result_flag = ENUM__throw;
  }

  if ((result_flag !== ENUM__normal))
  {
    if ((iteratorRecord["Done"] === false))
    {
      try
      {
        result = AO__IteratorClose(iteratorRecord, result_flag, result);
        var result_flag = ENUM__normal;
        if (result instanceof IN__ReturnCompletion) { result_flag = ENUM__return; result = result.value; }
      }
      catch(_result_err)
      {
        result = _result_err;
        var result_flag = ENUM__throw;
      }

    }

    if ((result_flag !== ENUM__normal))
    {
      AO__Call(promiseCapability["Reject"], undefined, [result]);
      return promiseCapability["Promise"];
    }

    result = result;
  }

  return result;
}
 }).race,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Promise, "reject", {
  value: ({ reject(r) {
  var C = this;
  var promiseCapability = AO__NewPromiseCapability(C);
  AO__Call(promiseCapability["Reject"], undefined, [r]);
  return promiseCapability["Promise"];
}
 }).reject,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Promise, "resolve", {
  value: ({ resolve(x) {
  var C = this;
  if (!(AO__IsObject(C)))
  {
    throw new TypeError;
  }

  return AO__PromiseResolve(C, x);
}
 }).resolve,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Promise, "try", {
  value: ({ try(callback, ...args) {
  var C = this;
  if (!(AO__IsObject(C)))
  {
    throw new TypeError;
  }

  var promiseCapability = AO__NewPromiseCapability(C);
  try
  {
    var status = AO__Call(callback, undefined, args);
    var status_flag = ENUM__normal;
  }
  catch(_status_err)
  {
    status = _status_err;
    var status_flag = ENUM__throw;
  }

  if ((status_flag !== ENUM__normal))
  {
    AO__Call(promiseCapability["Reject"], undefined, [status]);
  }
  else
  {
    AO__Call(promiseCapability["Resolve"], undefined, [status]);
  }

  return promiseCapability["Promise"];
}
 }).try,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Promise, "withResolvers", {
  value: ({ withResolvers() {
  var C = this;
  var promiseCapability = AO__NewPromiseCapability(C);
  var obj = AO__OrdinaryObjectCreate(Object.prototype);
  AO__CreateDataPropertyOrThrow(obj, "promise", promiseCapability["Promise"]);
  AO__CreateDataPropertyOrThrow(obj, "resolve", promiseCapability["Resolve"]);
  AO__CreateDataPropertyOrThrow(obj, "reject", promiseCapability["Reject"]);
  return obj;
}
 }).withResolvers,
  writable: true,
  enumerable: false,
  configurable: true,
});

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
  Object.defineProperty(Promise, Symbol.species, {
    get: tmpGetter,
    enumerable: false,
    configurable: true,
  });
})();

Object.defineProperty(Promise.prototype, Symbol.toStringTag, {
  value: "Promise",
  writable: false,
  enumerable: false,
  configurable: true,
});
