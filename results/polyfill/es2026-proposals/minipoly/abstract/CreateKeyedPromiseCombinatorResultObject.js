"use strict";

var AO__CreateDataPropertyOrThrow = require("./CreateDataPropertyOrThrow");
var AO__OrdinaryObjectCreate = require("./manual/OrdinaryObjectCreate");

module.exports = function _self(entries) {
  var obj = AO__OrdinaryObjectCreate(null);
  for (var _x0 = 0; _x0 < entries.length; _x0++)
  {
    var entry = entries[_x0];
    AO__CreateDataPropertyOrThrow(obj, entry["Key"], entry["Value"]);
  }

  return obj;
}
