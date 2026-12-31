"use strict";

var ENUM__not_found = require("../internal/Enum")("not-found");
var IN__SubString = require("../internal/SubString");

module.exports = function _self(string, searchValue, fromIndex) {
  var len = string.length;
  if (((searchValue === "") && (fromIndex <= len)))
  {
    return fromIndex;
  }

  var searchLen = searchValue.length;
  for (var i = fromIndex; i <=(len - searchLen); i++)
  {
    var candidate = IN__SubString(string, i, (i + searchLen));
    if ((candidate === searchValue))
    {
      return i;
    }

  }

  return ENUM__not_found;
}
