"use strict";

var AO__TriggerPromiseReactions = require("./TriggerPromiseReactions");
var ENUM__fulfilled = require("../internal/Enum")("fulfilled");
var ENUM__unused = require("../internal/Enum")("unused");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(promise, value) {
  var _slots_promise = IN__SlotsOf(promise, true);
  var reactions = _slots_promise["PromiseFulfillReactions"];
  _slots_promise["PromiseResult"] = value;
  _slots_promise["PromiseFulfillReactions"] = undefined;
  _slots_promise["PromiseRejectReactions"] = undefined;
  _slots_promise["PromiseState"] = ENUM__fulfilled;
  AO__TriggerPromiseReactions(reactions, value);
  return ENUM__unused;
}
