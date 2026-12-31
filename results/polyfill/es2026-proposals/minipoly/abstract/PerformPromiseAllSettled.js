"use strict";

var AO__Call = require("./Call");
var AO__CreateArrayFromList = require("./CreateArrayFromList");
var AO__CreateBuiltinFunction = require("./manual/CreateBuiltinFunction");
var AO__CreateDataPropertyOrThrow = require("./CreateDataPropertyOrThrow");
var AO__Invoke = require("./Invoke");
var AO__IteratorStepValue = require("./IteratorStepValue");
var AO__OrdinaryObjectCreate = require("./manual/OrdinaryObjectCreate");
var ENUM__done = require("../internal/Enum")("done");
var IN__Append = require("../internal/Append");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(iteratorRecord, constructor, resultCapability, promiseResolve) {
  var values = [];
  var remainingElementsCount = {"Value": 1};
  var index = 0;
  while (true)
  {
    var next = AO__IteratorStepValue(iteratorRecord);
    if ((next === ENUM__done))
    {
      remainingElementsCount["Value"] = (remainingElementsCount["Value"] - 1);
      if ((remainingElementsCount["Value"] === 0))
      {
        var valuesArray = AO__CreateArrayFromList(values);
        AO__Call(resultCapability["Resolve"], undefined, [valuesArray]);
      }

      return resultCapability["Promise"];
    }

    IN__Append(values, undefined)
    var nextPromise = AO__Call(promiseResolve, constructor, [next]);
    var alreadyCalled = {"Value": false};
    var fulfilledSteps = (() => {var _self = (value) => {
  var F = _self;
  var _slot1 = IN__SlotsOf(F)["AlreadyCalled"];
  if ((_slot1["Value"] === true))
  {
    return undefined;
  }

  var _slot2 = IN__SlotsOf(F)["AlreadyCalled"];
  _slot2["Value"] = true;
  var obj = AO__OrdinaryObjectCreate(Object.prototype);
  AO__CreateDataPropertyOrThrow(obj, "status", "fulfilled");
  AO__CreateDataPropertyOrThrow(obj, "value", value);
  var thisIndex = IN__SlotsOf(F)["Index"];
  values[thisIndex] = obj;
  remainingElementsCount["Value"] = (remainingElementsCount["Value"] - 1);
  if ((remainingElementsCount["Value"] === 0))
  {
    var valuesArray = AO__CreateArrayFromList(values);
    return AO__Call(resultCapability["Resolve"], undefined, [valuesArray]);
  }

  return undefined;
}
; return _self;})();
    var onFulfilled = AO__CreateBuiltinFunction(fulfilledSteps, 1, "", ["AlreadyCalled", "Index"]);
    IN__SlotsOf(onFulfilled)["AlreadyCalled"] = alreadyCalled;
    IN__SlotsOf(onFulfilled)["Index"] = index;
    var rejectedSteps = (() => {var _self = (error) => {
  var F = _self;
  var _slot3 = IN__SlotsOf(F)["AlreadyCalled"];
  if ((_slot3["Value"] === true))
  {
    return undefined;
  }

  var _slot4 = IN__SlotsOf(F)["AlreadyCalled"];
  _slot4["Value"] = true;
  var obj = AO__OrdinaryObjectCreate(Object.prototype);
  AO__CreateDataPropertyOrThrow(obj, "status", "rejected");
  AO__CreateDataPropertyOrThrow(obj, "reason", error);
  var thisIndex = IN__SlotsOf(F)["Index"];
  values[thisIndex] = obj;
  remainingElementsCount["Value"] = (remainingElementsCount["Value"] - 1);
  if ((remainingElementsCount["Value"] === 0))
  {
    var valuesArray = AO__CreateArrayFromList(values);
    return AO__Call(resultCapability["Resolve"], undefined, [valuesArray]);
  }

  return undefined;
}
; return _self;})();
    var onRejected = AO__CreateBuiltinFunction(rejectedSteps, 1, "", ["AlreadyCalled", "Index"]);
    IN__SlotsOf(onRejected)["AlreadyCalled"] = alreadyCalled;
    IN__SlotsOf(onRejected)["Index"] = index;
    index = (index + 1);
    remainingElementsCount["Value"] = (remainingElementsCount["Value"] + 1);
    AO__Invoke(nextPromise, "then", [onFulfilled, onRejected]);
  }

}
