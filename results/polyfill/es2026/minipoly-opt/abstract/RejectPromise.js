"use strict";

var AO__HostPromiseRejectionTracker = require("./manual/HostPromiseRejectionTracker");
var AO__TriggerPromiseReactions = require("./TriggerPromiseReactions");
var ENUM__rejected = require("../internal/Enum")("rejected");
var ENUM__unused = require("../internal/Enum")("unused");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(promise, reason) {
  var _slots_promise = IN__SlotsOf(promise, true);
  var reactions = _slots_promise["PromiseRejectReactions"];
  _slots_promise["PromiseResult"] = reason;
  _slots_promise["PromiseFulfillReactions"] = undefined;
  _slots_promise["PromiseRejectReactions"] = undefined;
  _slots_promise["PromiseState"] = ENUM__rejected;
  if ((_slots_promise["PromiseIsHandled"] === false))
  {
    AO__HostPromiseRejectionTracker(promise, "reject");
  }

  AO__TriggerPromiseReactions(reactions, reason);
  return ENUM__unused;
}
