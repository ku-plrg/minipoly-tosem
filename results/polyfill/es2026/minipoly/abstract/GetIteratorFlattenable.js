"use strict";

var AO__Call = require("./Call");
var AO__GetIteratorDirect = require("./GetIteratorDirect");
var AO__GetMethod = require("./GetMethod");
var AO__IsObject = require("./manual/IsObject");
var ENUM__reject_primitives = require("../internal/Enum")("reject-primitives");
var SYMBOL__iterator = require("../internal/WellKnownSymbol")("iterator");

module.exports = function _self(obj, primitiveHandling) {
  if (!(AO__IsObject(obj)))
  {
    if ((primitiveHandling === ENUM__reject_primitives))
    {
      throw new TypeError;
    }

    if (!(typeof obj === "string"))
    {
      throw new TypeError;
    }

  }

  var method = AO__GetMethod(obj, SYMBOL__iterator);
  if ((method === undefined))
  {
    var iterator = obj;
  }
  else
  {
    var iterator = AO__Call(method, obj);
  }

  if (!(AO__IsObject(iterator)))
  {
    throw new TypeError;
  }

  return AO__GetIteratorDirect(iterator);
}
