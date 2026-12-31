"use strict";

var AO__ToNumber = require("./ToNumber");
var AO__ToPrimitive = require("./ToPrimitive");
var ENUM__number = require("../internal/Enum")("number");

module.exports = function _self(value) {
  var primValue = AO__ToPrimitive(value, ENUM__number);
  if ((typeof primValue === "bigint"))
  {
    return primValue;
  }

  return AO__ToNumber(primValue);
}
