"use strict";

var AO__Call = require("./Call");
var AO__CreateBuiltinFunction = require("./manual/CreateBuiltinFunction");
var AO__CreateDataPropertyOrThrow = require("./CreateDataPropertyOrThrow");
var AO__CreateKeyedPromiseCombinatorResultObject = require("./CreateKeyedPromiseCombinatorResultObject");
var AO__Get = require("./Get");
var AO__Invoke = require("./Invoke");
var AO__OrdinaryObjectCreate = require("./manual/OrdinaryObjectCreate");
var ENUM__all = require("../internal/Enum")("all");
var IN__Append = require("../internal/Append");
var IN__M_GetOwnProperty = require("../internal/M_GetOwnProperty");
var IN__M_OwnPropertyKeys = require("../internal/M_OwnPropertyKeys");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(variant, promises, ctor, resultCapability, promiseResolve) {
  var allKeys = IN__M_OwnPropertyKeys(promises);
  var entries = [];
  var remainingElementsCount = {"Value": 1};
  var index = 0;
  for (var _x0 = 0; _x0 < allKeys.length; _x0++)
  {
    var key = allKeys[_x0];
    var propertyDesc = IN__M_GetOwnProperty(promises, key);
    if ((!(propertyDesc === undefined) && (propertyDesc["Enumerable"] === true)))
    {
      var propertyValue = AO__Get(promises, key);
      IN__Append(entries, {"Key": key, "Value": undefined})
      var nextPromise = AO__Call(promiseResolve, ctor, [propertyValue]);
      var alreadyCalled = {"Value": false};
      var fulfilledSteps = (() => {var _self = (value) => {
  var activeFunc = _self;
  var _slot1 = IN__SlotsOf(activeFunc)["AlreadyCalled"];
  if ((_slot1["Value"] === true))
  {
    return undefined;
  }

  var _slot2 = IN__SlotsOf(activeFunc)["AlreadyCalled"];
  _slot2["Value"] = true;
  var thisIndex = activeFunc["Index"];
  if ((variant === ENUM__all))
  {
    entries[thisIndex]["Value"] = value;
  }
  else
  {
    var obj = AO__OrdinaryObjectCreate(Object.prototype);
    AO__CreateDataPropertyOrThrow(obj, "status", "fulfilled");
    AO__CreateDataPropertyOrThrow(obj, "value", value);
    entries[thisIndex]["Value"] = obj;
  }

  remainingElementsCount["Value"] = (remainingElementsCount["Value"] - 1);
  if ((remainingElementsCount["Value"] === 0))
  {
    var result = AO__CreateKeyedPromiseCombinatorResultObject(entries);
    return AO__Call(resultCapability["Resolve"], undefined, [result]);
  }

  return undefined;
}
; return _self;})();
      var onFulfilled = AO__CreateBuiltinFunction(fulfilledSteps, 1, "", ["AlreadyCalled", "Index"]);
      IN__SlotsOf(onFulfilled)["AlreadyCalled"] = alreadyCalled;
      onFulfilled["Index"] = index;
      if ((variant === ENUM__all))
      {
        var onRejected = resultCapability["Reject"];
      }
      else
      {
        var rejectedSteps = (() => {var _self = (error) => {
  var activeFunc = _self;
  var _slot3 = IN__SlotsOf(activeFunc)["AlreadyCalled"];
  if ((_slot3["Value"] === true))
  {
    return undefined;
  }

  var _slot4 = IN__SlotsOf(activeFunc)["AlreadyCalled"];
  _slot4["Value"] = true;
  var thisIndex = activeFunc["Index"];
  var obj = AO__OrdinaryObjectCreate(Object.prototype);
  AO__CreateDataPropertyOrThrow(obj, "status", "rejected");
  AO__CreateDataPropertyOrThrow(obj, "reason", error);
  entries[thisIndex]["Value"] = obj;
  remainingElementsCount["Value"] = (remainingElementsCount["Value"] - 1);
  if ((remainingElementsCount["Value"] === 0))
  {
    var result = AO__CreateKeyedPromiseCombinatorResultObject(entries);
    return AO__Call(resultCapability["Resolve"], undefined, [result]);
  }

  return undefined;
}
; return _self;})();
        var onRejected = AO__CreateBuiltinFunction(rejectedSteps, 1, "", ["AlreadyCalled", "Index"]);
        IN__SlotsOf(onRejected)["AlreadyCalled"] = alreadyCalled;
        onRejected["Index"] = index;
      }

      remainingElementsCount["Value"] = (remainingElementsCount["Value"] + 1);
      AO__Invoke(nextPromise, "then", [onFulfilled, onRejected]);
      index = (index + 1);
    }

  }

  remainingElementsCount["Value"] = (remainingElementsCount["Value"] - 1);
  if ((remainingElementsCount["Value"] === 0))
  {
    var result = AO__CreateKeyedPromiseCombinatorResultObject(entries);
    AO__Call(resultCapability["Resolve"], undefined, [result]);
  }

  return resultCapability["Promise"];
}
