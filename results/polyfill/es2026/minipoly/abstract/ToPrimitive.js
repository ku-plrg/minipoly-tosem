"use strict";

var AO__Call = require("./Call");
var AO__GetMethod = require("./GetMethod");
var AO__IsObject = require("./manual/IsObject");
var AO__OrdinaryToPrimitive = require("./OrdinaryToPrimitive");
var ENUM__number = require("../internal/Enum")("number");
var ENUM__string = require("../internal/Enum")("string");
var SYMBOL__toPrimitive = require("../internal/WellKnownSymbol")("toPrimitive");

module.exports = function _self(input) {
  var preferredTypeIsPresent = arguments.length > 1;
  var preferredType = arguments.length > 1 ? arguments[1] : undefined;
  if ((AO__IsObject(input)))
  {
    var exoticToPrim = AO__GetMethod(input, SYMBOL__toPrimitive);
    if (!(exoticToPrim === undefined))
    {
      if (!(preferredTypeIsPresent))
      {
        var hint = "default";
      }
      else
      {
        if ((preferredType === ENUM__string))
        {
          var hint = "string";
        }
        else
        {
          var hint = "number";
        }

      }

      var result = AO__Call(exoticToPrim, input, [hint]);
      if (!(AO__IsObject(result)))
      {
        return result;
      }

      throw new TypeError;
    }

    if (!(preferredTypeIsPresent))
    {
      preferredType = ENUM__number;
    }

    return AO__OrdinaryToPrimitive(input, preferredType);
  }

  return input;
}
