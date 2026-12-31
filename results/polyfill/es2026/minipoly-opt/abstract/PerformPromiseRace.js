"use strict";

var AO__Call = require("./Call");
var AO__Invoke = require("./Invoke");
var AO__IteratorStepValue = require("./IteratorStepValue");
var ENUM__done = require("../internal/Enum")("done");

module.exports = function _self(iteratorRecord, constructor, resultCapability, promiseResolve) {
  while (true)
  {
    var next = AO__IteratorStepValue(iteratorRecord);
    if ((next === ENUM__done))
    {
      return resultCapability["Promise"];
    }

    var nextPromise = AO__Call(promiseResolve, constructor, [next]);
    AO__Invoke(nextPromise, "then", [resultCapability["Resolve"], resultCapability["Reject"]]);
  }

}
