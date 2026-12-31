"use strict";

var AO__AsyncFromSyncIteratorContinuation = require("./abstract/AsyncFromSyncIteratorContinuation");
var AO__Call = require("./abstract/Call");
var AO__CreateIteratorResultObject = require("./abstract/CreateIteratorResultObject");
var AO__GetMethod = require("./abstract/GetMethod");
var AO__IsObject = require("./abstract/manual/IsObject");
var AO__NewPromiseCapability = require("./abstract/NewPromiseCapability");
var ENUM__normal = require("./internal/Enum")("normal");
var ENUM__throw = require("./internal/Enum")("throw");
var IN__AsyncFromSyncIteratorPrototype = require("./internal/AsyncFromSyncIteratorPrototype");
var IN__SlotsOf = require("./internal/SlotsOf");

if (!IN__AsyncFromSyncIteratorPrototype.return) {
  Object.defineProperty(IN__AsyncFromSyncIteratorPrototype, "return", {
    value: ({ return() {
    var valueIsPresent = arguments.length > 0;
    var value = arguments.length > 0 ? arguments[0] : undefined;
    var O = this;
    var promiseCapability = AO__NewPromiseCapability(Promise);
    var syncIteratorRecord = IN__SlotsOf(O)["SyncIteratorRecord"];
    var syncIterator = syncIteratorRecord["Iterator"];
    try
    {
      var return_var = AO__GetMethod(syncIterator, "return");
      var return_flag = ENUM__normal;
    }
    catch(_return_err)
    {
      return_var = _return_err;
      var return_flag = ENUM__throw;
    }

    if ((return_flag !== ENUM__normal))
    {
      AO__Call(promiseCapability["Reject"], undefined, [return_var]);
      return promiseCapability["Promise"];
    }

    return_var = return_var;
    if ((return_var === undefined))
    {
      var iteratorResult = AO__CreateIteratorResultObject(value, true);
      AO__Call(promiseCapability["Resolve"], undefined, [iteratorResult]);
      return promiseCapability["Promise"];
    }

    if ((valueIsPresent))
    {
      try
      {
        var result = AO__Call(return_var, syncIterator, [value]);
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
        var result = AO__Call(return_var, syncIterator);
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

    return AO__AsyncFromSyncIteratorContinuation(result, promiseCapability, syncIteratorRecord, false);
  }
   }).return,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
