"use strict";

var AO__TypedArrayElementSize = require("./TypedArrayElementSize");
var ENUM__auto = require("../internal/Enum")("auto");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(taRecord) {
  var O = taRecord["Object"];
  if (!(IN__SlotsOf(O)["ArrayLength"] === ENUM__auto))
  {
    return IN__SlotsOf(O)["ArrayLength"];
  }

  var byteOffset = IN__SlotsOf(O)["ByteOffset"];
  var elementSize = AO__TypedArrayElementSize(O);
  var byteLength = taRecord["CachedBufferByteLength"];
  return Math.floor(((byteLength - byteOffset) / elementSize));
}
