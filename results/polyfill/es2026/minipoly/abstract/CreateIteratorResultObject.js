"use strict";

var AO__CreateDataPropertyOrThrow = require("./CreateDataPropertyOrThrow");
var AO__OrdinaryObjectCreate = require("./manual/OrdinaryObjectCreate");

module.exports = function _self(value, done) {
  var obj = AO__OrdinaryObjectCreate(Object.prototype);
  AO__CreateDataPropertyOrThrow(obj, "value", value);
  AO__CreateDataPropertyOrThrow(obj, "done", done);
  return obj;
}
