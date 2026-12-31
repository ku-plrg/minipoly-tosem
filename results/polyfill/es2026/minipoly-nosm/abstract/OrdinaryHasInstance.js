"use strict";

var AO__Get = require("./Get");
var AO__InstanceofOperator = function () { return require("./InstanceofOperator").apply(this, arguments); };
var AO__IsCallable = require("./manual/IsCallable");
var AO__IsObject = require("./manual/IsObject");
var AO__SameValue = require("./manual/SameValue");
var IN__M_GetPrototypeOf = require("../internal/M_GetPrototypeOf");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(C, O) {
  var _slots_C = IN__SlotsOf(C, true);
  if ((AO__IsCallable(C) === false))
  {
    return false;
  }

  if (("BoundTargetFunction" in _slots_C))
  {
    var BC = _slots_C["BoundTargetFunction"];
    return AO__InstanceofOperator(O, BC);
  }

  if (!(AO__IsObject(O)))
  {
    return false;
  }

  var P = AO__Get(C, "prototype");
  if (!(AO__IsObject(P)))
  {
    throw new TypeError;
  }

  while (true)
  {
    O = IN__M_GetPrototypeOf(O);
    if ((O === null))
    {
      return false;
    }

    if ((AO__SameValue(P, O) === true))
    {
      return true;
    }

  }

}
