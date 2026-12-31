"use strict";

var AO__ArrayCreate = require("./manual/ArrayCreate");
var AO__CreateDataPropertyOrThrow = require("./CreateDataPropertyOrThrow");
var AO__ToString = require("./manual/ToString");

module.exports = function _self(elements) {
  var array = AO__ArrayCreate(0);
  var n = 0;
  for (var _x0 = 0; _x0 < elements.length; _x0++)
  {
    var e = elements[_x0];
    AO__CreateDataPropertyOrThrow(array, AO__ToString(n), e);
    n = (n + 1);
  }

  return array;
}
