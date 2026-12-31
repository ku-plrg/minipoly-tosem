"use strict";

var AO__ToPrimitive = require("./ToPrimitive");
var AO__ToString = require("./manual/ToString");
var ENUM__string = require("../internal/Enum")("string");

module.exports = function _self(argument) {
  var key = AO__ToPrimitive(argument, ENUM__string);
  if ((typeof key === "symbol"))
  {
    return key;
  }

  return AO__ToString(key);
}
