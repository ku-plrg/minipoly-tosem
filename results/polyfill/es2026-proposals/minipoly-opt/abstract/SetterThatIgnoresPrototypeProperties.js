"use strict";

var AO__CreateDataPropertyOrThrow = require("./CreateDataPropertyOrThrow");
var AO__IsObject = require("./manual/IsObject");
var AO__SameValue = require("./manual/SameValue");
var AO__Set = require("./Set");
var ENUM__unused = require("../internal/Enum")("unused");
var IN__M_GetOwnProperty = require("../internal/M_GetOwnProperty");

module.exports = function _self(thisValue, home, p, v) {
  if (!(AO__IsObject(thisValue)))
  {
    throw new TypeError;
  }

  if ((AO__SameValue(thisValue, home) === true))
  {
    throw new TypeError;
  }

  var desc = IN__M_GetOwnProperty(thisValue, p);
  if ((desc === undefined))
  {
    AO__CreateDataPropertyOrThrow(thisValue, p, v);
  }
  else
  {
    AO__Set(thisValue, p, v, true);
  }

  return ENUM__unused;
}
