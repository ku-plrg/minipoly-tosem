"use strict";

var AO__Call = require("./Call");
var AO__CreateArrayFromList = require("./CreateArrayFromList");
var AO__CreateBuiltinFunction = require("./manual/CreateBuiltinFunction");
var AO__DefinePropertyOrThrow = require("./DefinePropertyOrThrow");
var AO__Invoke = require("./Invoke");
var AO__IteratorStepValue = require("./IteratorStepValue");
var ENUM__done = require("../internal/Enum")("done");
var IN__AggregateError = require("../internal/AggregateError");
var IN__Append = require("../internal/Append");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(iteratorRecord, constructor, resultCapability, promiseResolve) {
  var errors = [];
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
        var aggregateError = IN__AggregateError();
        AO__DefinePropertyOrThrow(aggregateError, "errors", {"Configurable": true, "Enumerable": false, "Writable": true, "Value": AO__CreateArrayFromList(errors)});
        AO__Call(resultCapability["Reject"], undefined, [aggregateError]);
      }

      return resultCapability["Promise"];
    }

    IN__Append(errors, undefined)
    var nextPromise = AO__Call(promiseResolve, constructor, [next]);
    var rejectedSteps = (() => {var _self = (error) => {
  var F = _self;
  if ((IN__SlotsOf(F)["AlreadyCalled"] === true))
  {
    return undefined;
  }

  IN__SlotsOf(F)["AlreadyCalled"] = true;
  var thisIndex = IN__SlotsOf(F)["Index"];
  errors[thisIndex] = error;
  remainingElementsCount["Value"] = (remainingElementsCount["Value"] - 1);
  if ((remainingElementsCount["Value"] === 0))
  {
    var aggregateError = IN__AggregateError();
    AO__DefinePropertyOrThrow(aggregateError, "errors", {"Configurable": true, "Enumerable": false, "Writable": true, "Value": AO__CreateArrayFromList(errors)});
    return AO__Call(resultCapability["Reject"], undefined, [aggregateError]);
  }

  return undefined;
}
; return _self;})();
    var onRejected = AO__CreateBuiltinFunction(rejectedSteps, 1, "", ["AlreadyCalled", "Index"]);
    IN__SlotsOf(onRejected)["AlreadyCalled"] = false;
    IN__SlotsOf(onRejected)["Index"] = index;
    index = (index + 1);
    remainingElementsCount["Value"] = (remainingElementsCount["Value"] + 1);
    AO__Invoke(nextPromise, "then", [resultCapability["Resolve"], onRejected]);
  }

}
