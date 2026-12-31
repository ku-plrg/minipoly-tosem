"use strict";

var AO__Call = require("./Call");
var AO__Get = require("./Get");
var AO__IsPromise = require("./IsPromise");
var AO__NewPromiseCapability = require("./NewPromiseCapability");
var AO__SameValue = require("./manual/SameValue");

module.exports = function _self(C, x) {
  if ((AO__IsPromise(x) === true))
  {
    var xConstructor = AO__Get(x, "constructor");
    if ((AO__SameValue(xConstructor, C) === true))
    {
      return x;
    }

  }

  var promiseCapability = AO__NewPromiseCapability(C);
  AO__Call(promiseCapability["Resolve"], undefined, [x]);
  return promiseCapability["Promise"];
}
