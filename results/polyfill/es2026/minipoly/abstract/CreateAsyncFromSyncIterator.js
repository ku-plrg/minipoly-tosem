"use strict";

var AO__Get = require("./Get");
var AO__OrdinaryObjectCreate = require("./manual/OrdinaryObjectCreate");
var IN__AsyncFromSyncIteratorPrototype = require("../internal/AsyncFromSyncIteratorPrototype");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(syncIteratorRecord) {
  var asyncIterator = AO__OrdinaryObjectCreate(IN__AsyncFromSyncIteratorPrototype, ["SyncIteratorRecord"]);
  IN__SlotsOf(asyncIterator)["SyncIteratorRecord"] = syncIteratorRecord;
  var nextMethod = AO__Get(asyncIterator, "next");
  var iteratorRecord = {"Iterator": asyncIterator, "NextMethod": nextMethod, "Done": false};
  return iteratorRecord;
}
