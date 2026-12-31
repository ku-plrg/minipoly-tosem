"use strict";

var AO__Call = require("./Call");
var AO__GetIteratorDirect = require("./GetIteratorDirect");
var AO__IsObject = require("./manual/IsObject");

module.exports = function _self(obj, method) {
  var iterator = AO__Call(method, obj);
  if (!(AO__IsObject(iterator)))
  {
    throw new TypeError;
  }

  return AO__GetIteratorDirect(iterator);
}
