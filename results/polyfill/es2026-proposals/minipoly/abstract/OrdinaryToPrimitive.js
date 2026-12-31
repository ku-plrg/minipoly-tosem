"use strict";

var AO__Call = require("./Call");
var AO__Get = require("./Get");
var AO__IsCallable = require("./manual/IsCallable");
var AO__IsObject = require("./manual/IsObject");
var ENUM__string = require("../internal/Enum")("string");

module.exports = function _self(O, hint) {
  if ((hint === ENUM__string))
  {
    var methodNames = ["toString", "valueOf"];
  }
  else
  {
    var methodNames = ["valueOf", "toString"];
  }

  for (var _x0 = 0; _x0 < methodNames.length; _x0++)
  {
    var name = methodNames[_x0];
    var method = AO__Get(O, name);
    if ((AO__IsCallable(method) === true))
    {
      var result = AO__Call(method, O);
      if (!(AO__IsObject(result)))
      {
        return result;
      }

    }

  }

  throw new TypeError;
}
