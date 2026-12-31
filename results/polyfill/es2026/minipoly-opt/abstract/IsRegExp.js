"use strict";

var AO__Get = require("./Get");
var AO__IsObject = require("./manual/IsObject");
var AO__ToBoolean = require("./manual/ToBoolean");
var IN__SlotsOf = require("../internal/SlotsOf");
var SYMBOL__match = require("../internal/WellKnownSymbol")("match");

module.exports = function _self(argument) {
  if (!(AO__IsObject(argument)))
  {
    return false;
  }

  var matcher = AO__Get(argument, SYMBOL__match);
  if (!(matcher === undefined))
  {
    return AO__ToBoolean(matcher);
  }

  if (("RegExpMatcher" in IN__SlotsOf(argument, true)))
  {
    return true;
  }

  return false;
}
