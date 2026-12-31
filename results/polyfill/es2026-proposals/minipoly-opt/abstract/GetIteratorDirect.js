"use strict";

var AO__Get = require("./Get");

module.exports = function _self(obj) {
  var nextMethod = AO__Get(obj, "next");
  var iteratorRecord = {"Iterator": obj, "NextMethod": nextMethod, "Done": false};
  return iteratorRecord;
}
