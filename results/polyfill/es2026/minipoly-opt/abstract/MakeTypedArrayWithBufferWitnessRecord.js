"use strict";

var AO__ArrayBufferByteLength = require("./manual/ArrayBufferByteLength");
var AO__IsDetachedBuffer = require("./IsDetachedBuffer");
var ENUM__detached = require("../internal/Enum")("detached");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(obj, order) {
  var buffer = IN__SlotsOf(obj)["ViewedArrayBuffer"];
  if ((AO__IsDetachedBuffer(buffer) === true))
  {
    var byteLength = ENUM__detached;
  }
  else
  {
    var byteLength = AO__ArrayBufferByteLength(buffer, order);
  }

  return {"Object": obj, "CachedBufferByteLength": byteLength};
}
