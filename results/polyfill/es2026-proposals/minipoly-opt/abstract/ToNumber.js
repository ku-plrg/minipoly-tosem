"use strict";

var AO__StringToNumber = require("./manual/StringToNumber");
var AO__ToNumber = function () { return require("./ToNumber").apply(this, arguments); };
var AO__ToPrimitive = require("./ToPrimitive");
var ENUM__number = require("../internal/Enum")("number");

module.exports = function _self(argument) {
  if ((typeof argument === "number"))
  {
    return argument;
  }

  if (((function (_x0) { return (typeof _x0 === "symbol"||typeof _x0 === "bigint"); })(argument)))
  {
    throw new TypeError;
  }

  if ((argument === undefined))
  {
    return NaN;
  }

  if (((argument === null || argument === false)))
  {
    return 0;
  }

  if ((argument === true))
  {
    return 1;
  }

  if ((typeof argument === "string"))
  {
    return AO__StringToNumber(argument);
  }

  var primValue = AO__ToPrimitive(argument, ENUM__number);
  return AO__ToNumber(primValue);
}
