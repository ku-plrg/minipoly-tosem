"use strict";

var AO__CanonicalizeKeyedCollectionKey = require("./CanonicalizeKeyedCollectionKey");
var ENUM__empty = require("../internal/Enum")("empty");
var ENUM__not_found = require("../internal/Enum")("not-found");

module.exports = function _self(setData, value) {
  value = AO__CanonicalizeKeyedCollectionKey(value);
  var size = setData.length;
  var index = 0;
  while ((index < size))
  {
    var e = setData[index];
    if ((!(e === ENUM__empty) && (e === value)))
    {
      return index;
    }

    index = (index + 1);
  }

  return ENUM__not_found;
}
