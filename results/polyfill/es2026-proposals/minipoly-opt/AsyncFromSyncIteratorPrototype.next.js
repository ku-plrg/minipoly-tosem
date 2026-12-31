"use strict";

var AO__AsyncFromSyncIteratorContinuation = require("./abstract/AsyncFromSyncIteratorContinuation");
var AO__Call = require("./abstract/Call");
var AO__IteratorNext = require("./abstract/IteratorNext");
var AO__NewPromiseCapability = require("./abstract/NewPromiseCapability");
var ENUM__normal = require("./internal/Enum")("normal");
var ENUM__throw = require("./internal/Enum")("throw");
var IN__AsyncFromSyncIteratorPrototype = require("./internal/AsyncFromSyncIteratorPrototype");
var IN__SlotsOf = require("./internal/SlotsOf");

if (!IN__AsyncFromSyncIteratorPrototype.next) {
  Object.defineProperty(IN__AsyncFromSyncIteratorPrototype, "next", {
    value: ({ next() {
    var valueIsPresent = arguments.length > 0;
    var value = arguments.length > 0 ? arguments[0] : undefined;
    var O = this;
    var promiseCapability = AO__NewPromiseCapability(Promise);
    var syncIteratorRecord = IN__SlotsOf(O)["SyncIteratorRecord"];
    if ((valueIsPresent))
    {
      try
      {
        var result = AO__IteratorNext(syncIteratorRecord, value);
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
        var result = AO__IteratorNext(syncIteratorRecord);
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
    return AO__AsyncFromSyncIteratorContinuation(result, promiseCapability, syncIteratorRecord, true);
  }
   }).next,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
