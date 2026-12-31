"use strict";

var AO__RequireObjectCoercible = require("./RequireObjectCoercible");
var AO__ToString = require("./manual/ToString");
var ENUM__end = require("../internal/Enum")("end");
var ENUM__start = require("../internal/Enum")("start");
var IN__Trim = require("../internal/Trim");

module.exports = function _self(string, where) {
  AO__RequireObjectCoercible(string);
  var S = AO__ToString(string);
  if ((where === ENUM__start))
  {
    var T = IN__Trim(S, true, false);
  }
  else
  {
    if ((where === ENUM__end))
    {
      var T = IN__Trim(S, false, true);
    }
    else
    {
      var T = IN__Trim(S, true, true);
    }

  }

  return T;
}
