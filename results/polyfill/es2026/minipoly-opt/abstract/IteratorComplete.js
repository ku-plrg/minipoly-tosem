"use strict";

var AO__Get = require("./Get");
var AO__ToBoolean = require("./manual/ToBoolean");

module.exports = function _self(iteratorResult) {
  return AO__ToBoolean(AO__Get(iteratorResult, "done"));
}
