"use strict";

var AO__HostEnqueuePromiseJob = require("./manual/HostEnqueuePromiseJob");
var AO__HostMakeJobCallback = require("./HostMakeJobCallback");
var AO__HostPromiseRejectionTracker = require("./manual/HostPromiseRejectionTracker");
var AO__IsCallable = require("./manual/IsCallable");
var AO__NewPromiseReactionJob = require("./NewPromiseReactionJob");
var ENUM__empty = require("../internal/Enum")("empty");
var ENUM__fulfill = require("../internal/Enum")("fulfill");
var ENUM__fulfilled = require("../internal/Enum")("fulfilled");
var ENUM__pending = require("../internal/Enum")("pending");
var ENUM__reject = require("../internal/Enum")("reject");
var IN__Append = require("../internal/Append");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(promise, onFulfilled, onRejected) {
  var resultCapabilityIsPresent = arguments.length > 3;
  var resultCapability = arguments.length > 3 ? arguments[3] : undefined;
  var _slots_promise = IN__SlotsOf(promise, true);
  if (!(resultCapabilityIsPresent))
  {
    resultCapability = undefined;
  }

  if ((AO__IsCallable(onFulfilled) === false))
  {
    var onFulfilledJobCallback = ENUM__empty;
  }
  else
  {
    var onFulfilledJobCallback = AO__HostMakeJobCallback(onFulfilled);
  }

  if ((AO__IsCallable(onRejected) === false))
  {
    var onRejectedJobCallback = ENUM__empty;
  }
  else
  {
    var onRejectedJobCallback = AO__HostMakeJobCallback(onRejected);
  }

  var fulfillReaction = {"Capability": resultCapability, "Type": ENUM__fulfill, "Handler": onFulfilledJobCallback};
  var rejectReaction = {"Capability": resultCapability, "Type": ENUM__reject, "Handler": onRejectedJobCallback};
  if ((_slots_promise["PromiseState"] === ENUM__pending))
  {
    IN__Append(_slots_promise["PromiseFulfillReactions"], fulfillReaction);
    IN__Append(_slots_promise["PromiseRejectReactions"], rejectReaction);
  }
  else
  {
    if ((_slots_promise["PromiseState"] === ENUM__fulfilled))
    {
      var value = _slots_promise["PromiseResult"];
      var fulfillJob = AO__NewPromiseReactionJob(fulfillReaction, value);
      AO__HostEnqueuePromiseJob(fulfillJob["Job"], fulfillJob["Realm"]);
    }
    else
    {
      var reason = _slots_promise["PromiseResult"];
      if ((_slots_promise["PromiseIsHandled"] === false))
      {
        AO__HostPromiseRejectionTracker(promise, "handle");
      }

      var rejectJob = AO__NewPromiseReactionJob(rejectReaction, reason);
      AO__HostEnqueuePromiseJob(rejectJob["Job"], rejectJob["Realm"]);
    }

  }

  _slots_promise["PromiseIsHandled"] = true;
  if ((resultCapability === undefined))
  {
    return undefined;
  }

  return resultCapability["Promise"];
}
