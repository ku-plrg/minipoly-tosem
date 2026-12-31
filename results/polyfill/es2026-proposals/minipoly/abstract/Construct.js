"use strict";

var IN__M_Construct = require("../internal/M_Construct");

module.exports = function _self(F) {
  var argumentsListIsPresent = arguments.length > 1;
  var newTargetIsPresent = arguments.length > 2;
  var argumentsList = arguments.length > 1 ? arguments[1] : undefined;
  var newTarget = arguments.length > 2 ? arguments[2] : undefined;
  if (!(newTargetIsPresent))
  {
    newTarget = F;
  }

  if (!(argumentsListIsPresent))
  {
    argumentsList = [];
  }

  return IN__M_Construct(F, argumentsList, newTarget);
}
