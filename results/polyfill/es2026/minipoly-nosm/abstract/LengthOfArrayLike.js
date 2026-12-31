"use strict";

var AO__Get = require("./Get");
var AO__ToLength = require("./ToLength");

module.exports = function _self(obj) {
  return AO__ToLength(AO__Get(obj, "length"));
}
