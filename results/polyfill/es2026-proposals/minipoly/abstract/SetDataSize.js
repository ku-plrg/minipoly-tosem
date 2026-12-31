"use strict";

var ENUM__empty = require("../internal/Enum")("empty");

module.exports = function _self(setData) {
  var count = 0;
  for (var _x0 = 0; _x0 < setData.length; _x0++)
  {
    var e = setData[_x0];
    if (!(e === ENUM__empty))
    {
      count = (count + 1);
    }

  }

  return count;
}
