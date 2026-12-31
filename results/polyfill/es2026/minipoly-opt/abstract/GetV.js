"use strict";

var AO__ToObject = require("./manual/ToObject");
var IN__M_Get = require("../internal/M_Get");

module.exports = function _self(V, P) {
  var O = AO__ToObject(V);
  return IN__M_Get(O, P, V);
}
