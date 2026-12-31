"use strict";

var AO__Call = require("./Call");
var AO__CreateArrayFromList = require("./CreateArrayFromList");
var AO__CreateBuiltinFunction = require("./manual/CreateBuiltinFunction");
var AO__Invoke = require("./Invoke");
var AO__IteratorStepValue = require("./IteratorStepValue");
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
    var fulfilledSteps = (() => {var _self = (value) => {
  var F = _self;
  if ((IN__SlotsOf(F)["AlreadyCalled"] === true))
  {
    return undefined;
  }

  IN__SlotsOf(F)["AlreadyCalled"] = true;
  var thisIndex = IN__SlotsOf(F)["Index"];
  values[thisIndex] = value;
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
    IN__SlotsOf(onFulfilled)["AlreadyCalled"] = false;
    IN__SlotsOf(onFulfilled)["Index"] = index;
    index = (index + 1);
    remainingElementsCount["Value"] = (remainingElementsCount["Value"] + 1);
    AO__Invoke(nextPromise, "then", [onFulfilled, resultCapability["Reject"]]);
  }

}
