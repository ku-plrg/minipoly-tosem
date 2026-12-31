"use strict";

var AO__IsDetachedBuffer = require("./IsDetachedBuffer");
var AO__TypedArrayElementSize = require("./TypedArrayElementSize");
var ENUM__auto = require("../internal/Enum")("auto");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(taRecord) {
  var O = taRecord["Object"];
  var bufferByteLength = taRecord["CachedBufferByteLength"];
  if ((AO__IsDetachedBuffer(IN__SlotsOf(O)["ViewedArrayBuffer"]) === true))
  {
    return true;
  }

  var byteOffsetStart = IN__SlotsOf(O)["ByteOffset"];
  if ((IN__SlotsOf(O)["ArrayLength"] === ENUM__auto))
  {
    var byteOffsetEnd = bufferByteLength;
  }
  else
  {
    var elementSize = AO__TypedArrayElementSize(O);
    var arrayByteLength = (IN__SlotsOf(O)["ArrayLength"] * elementSize);
    var byteOffsetEnd = (byteOffsetStart + arrayByteLength);
  }

  if (((byteOffsetStart > bufferByteLength) || (byteOffsetEnd > bufferByteLength)))
  {
    return true;
  }

  return false;
}
