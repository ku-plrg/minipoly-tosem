"use strict";

var AO__Get = require("./Get");
var AO__IsCallable = require("./manual/IsCallable");
var AO__IsObject = require("./manual/IsObject");
var AO__ToIntegerOrInfinity = require("./ToIntegerOrInfinity");
var AO__ToNumber = require("./ToNumber");

module.exports = function _self(obj) {
  if (!(AO__IsObject(obj)))
  {
    throw new TypeError;
  }

  var rawSize = AO__Get(obj, "size");
  var numSize = AO__ToNumber(rawSize);
  if ((numSize !== numSize))
  {
    throw new TypeError;
  }

  var intSize = AO__ToIntegerOrInfinity(numSize);
  if ((intSize < 0))
  {
    throw new RangeError;
  }

  var has = AO__Get(obj, "has");
  if ((AO__IsCallable(has) === false))
  {
    throw new TypeError;
  }

  var keys = AO__Get(obj, "keys");
  if ((AO__IsCallable(keys) === false))
  {
    throw new TypeError;
  }

  return {"SetObject": obj, "Size": intSize, "Has": has, "Keys": keys};
}
