"use strict";

var AO__Get = require("./Get");
var AO__IsCallable = require("./manual/IsCallable");

module.exports = function _self(promiseConstructor) {
  var promiseResolve = AO__Get(promiseConstructor, "resolve");
  if ((AO__IsCallable(promiseResolve) === false))
  {
    throw new TypeError;
  }

  return promiseResolve;
}
