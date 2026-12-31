"use strict";

var AO__ToString = require("./manual/ToString");
var ENUM__any = require("../internal/Enum")("any");
var ENUM__reject = require("../internal/Enum")("reject");
var ENUM__required = require("../internal/Enum")("required");
var IN__Contains = require("../internal/Contains");

module.exports = function _self(value, typeMismatchHandling, allowedValues, defaultValue) {
  if ((value === undefined))
  {
    if ((defaultValue === ENUM__required))
    {
      throw new TypeError;
    }

    return defaultValue;
  }

  if (((typeMismatchHandling === ENUM__reject) && !(typeof value === "string")))
  {
    throw new TypeError;
  }

  value = AO__ToString(value);
  if ((!(allowedValues === ENUM__any) && !(IN__Contains(allowedValues, value))))
  {
    if ((typeMismatchHandling === ENUM__reject))
    {
      throw new TypeError;
    }
    else
    {
      throw new RangeError;
    }

  }

  return value;
}
