"use strict";

var AO__Construct = require("./Construct");
var AO__CreateBuiltinFunction = require("./manual/CreateBuiltinFunction");
var AO__IsCallable = require("./manual/IsCallable");
var AO__IsConstructor = require("./manual/IsConstructor");

module.exports = function _self(C) {
  if ((AO__IsConstructor(C) === false))
  {
    throw new TypeError;
  }

  var resolvingFunctions = {"Resolve": undefined, "Reject": undefined};
  var executorClosure = (() => {var _self = (resolve, reject) => {
  if (!(resolvingFunctions["Resolve"] === undefined))
  {
    throw new TypeError;
  }

  if (!(resolvingFunctions["Reject"] === undefined))
  {
    throw new TypeError;
  }

  resolvingFunctions["Resolve"] = resolve;
  resolvingFunctions["Reject"] = reject;
  return undefined;
}
; return _self;})();
  var executor = AO__CreateBuiltinFunction(executorClosure, 2, "", []);
  var promise = AO__Construct(C, [executor]);
  if ((AO__IsCallable(resolvingFunctions["Resolve"]) === false))
  {
    throw new TypeError;
  }

  if ((AO__IsCallable(resolvingFunctions["Reject"]) === false))
  {
    throw new TypeError;
  }

  return {"Promise": promise, "Resolve": resolvingFunctions["Resolve"], "Reject": resolvingFunctions["Reject"]};
}
