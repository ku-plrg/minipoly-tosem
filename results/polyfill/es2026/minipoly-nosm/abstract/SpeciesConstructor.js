"use strict";

var AO__Get = require("./Get");
var AO__IsConstructor = require("./manual/IsConstructor");
var AO__IsObject = require("./manual/IsObject");
var SYMBOL__species = require("../internal/WellKnownSymbol")("species");

module.exports = function _self(O, defaultConstructor) {
  var C = AO__Get(O, "constructor");
  if ((C === undefined))
  {
    return defaultConstructor;
  }

  if (!(AO__IsObject(C)))
  {
    throw new TypeError;
  }

  var S = AO__Get(C, SYMBOL__species);
  if (((S === undefined || S === null)))
  {
    return defaultConstructor;
  }

  if ((AO__IsConstructor(S) === true))
  {
    return S;
  }

  throw new TypeError;
}
