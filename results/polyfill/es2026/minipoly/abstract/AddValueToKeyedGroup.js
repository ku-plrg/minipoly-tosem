"use strict";

var AO__SameValue = require("./manual/SameValue");
var ENUM__unused = require("../internal/Enum")("unused");
var IN__Append = require("../internal/Append");

module.exports = function _self(groups, key, value) {
  for (var _x0 = 0; _x0 < groups.length; _x0++)
  {
    var g = groups[_x0];
    if ((AO__SameValue(g["Key"], key) === true))
    {
      IN__Append(g["Elements"], value)
      return ENUM__unused;
    }

  }

  var group = {"Key": key, "Elements": [value]};
  IN__Append(groups, group)
  return ENUM__unused;
}
