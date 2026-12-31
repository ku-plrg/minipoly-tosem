"use strict";

var AO__AsyncFromSyncIteratorContinuation = require("./abstract/AsyncFromSyncIteratorContinuation");
var AO__Call = require("./abstract/Call");
var AO__GetMethod = require("./abstract/GetMethod");
var AO__IsObject = require("./abstract/manual/IsObject");
var AO__IteratorClose = require("./abstract/IteratorClose");
var AO__NewPromiseCapability = require("./abstract/NewPromiseCapability");
var ENUM__empty = require("./internal/Enum")("empty");
var ENUM__normal = require("./internal/Enum")("normal");
var ENUM__return = require("./internal/Enum")("return");
var ENUM__throw = require("./internal/Enum")("throw");
var IN__AsyncFromSyncIteratorPrototype = require("./internal/AsyncFromSyncIteratorPrototype");
var IN__ReturnCompletion = require("./internal/ReturnCompletion");
var IN__SlotsOf = require("./internal/SlotsOf");

if (!IN__AsyncFromSyncIteratorPrototype.throw) {
  Object.defineProperty(IN__AsyncFromSyncIteratorPrototype, "throw", {
    value: ({ throw() {
    var valueIsPresent = arguments.length > 0;
    var value = arguments.length > 0 ? arguments[0] : undefined;
    var O = this;
    var promiseCapability = AO__NewPromiseCapability(Promise);
    var syncIteratorRecord = IN__SlotsOf(O)["SyncIteratorRecord"];
    var syncIterator = syncIteratorRecord["Iterator"];
    try
    {
      var throw_var = AO__GetMethod(syncIterator, "throw");
      var throw_flag = ENUM__normal;
    }
    catch(_throw_err)
    {
      throw_var = _throw_err;
      var throw_flag = ENUM__throw;
    }

    if ((throw_flag !== ENUM__normal))
    {
      AO__Call(promiseCapability["Reject"], undefined, [throw_var]);
      return promiseCapability["Promise"];
    }

    throw_var = throw_var;
    if ((throw_var === undefined))
    {
      var closeCompletion = ENUM__empty;
      var closeCompletion_flag = ENUM__normal;
      try
      {
        var result = AO__IteratorClose(syncIteratorRecord, closeCompletion_flag, closeCompletion);
        var result_flag = ENUM__normal;
        if (result instanceof IN__ReturnCompletion) { result_flag = ENUM__return; result = result.value; }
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
      AO__Call(promiseCapability["Reject"], undefined, [new TypeError()]);
      return promiseCapability["Promise"];
    }

    if ((valueIsPresent))
    {
      try
      {
        var result = AO__Call(throw_var, syncIterator, [value]);
        var result_flag = ENUM__normal;
      }
      catch(_result_err)
      {
        result = _result_err;
        var result_flag = ENUM__throw;
      }

    }
    else
    {
      try
      {
        var result = AO__Call(throw_var, syncIterator);
        var result_flag = ENUM__normal;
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
    if (!(AO__IsObject(result)))
    {
      AO__Call(promiseCapability["Reject"], undefined, [new TypeError()]);
      return promiseCapability["Promise"];
    }

    return AO__AsyncFromSyncIteratorContinuation(result, promiseCapability, syncIteratorRecord, true);
  }
   }).throw,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
