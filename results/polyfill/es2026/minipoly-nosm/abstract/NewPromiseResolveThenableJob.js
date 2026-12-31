"use strict";

var AO__Call = require("./Call");
var AO__CreateResolvingFunctions = function () { return require("./CreateResolvingFunctions").apply(this, arguments); };
var AO__GetFunctionRealm = require("./manual/GetFunctionRealm");
var AO__HostCallJobCallback = require("./HostCallJobCallback");
var ENUM__normal = require("../internal/Enum")("normal");
var ENUM__throw = require("../internal/Enum")("throw");
var IN__Global = require("../internal/Global");

module.exports = function _self(promiseToResolve, thenable, then) {
  var job = (() => {var _self = () => {
  var resolvingFunctions = AO__CreateResolvingFunctions(promiseToResolve);
  try
  {
    var thenCallResult = AO__HostCallJobCallback(then, thenable, [resolvingFunctions["Resolve"], resolvingFunctions["Reject"]]);
    var thenCallResult_flag = ENUM__normal;
  }
  catch(_thenCallResult_err)
  {
    thenCallResult = _thenCallResult_err;
    var thenCallResult_flag = ENUM__throw;
  }

  if ((thenCallResult_flag !== ENUM__normal))
  {
    return AO__Call(resolvingFunctions["Reject"], undefined, [thenCallResult]);
  }

  return thenCallResult;
}
; return _self;})();
  try
  {
    var getThenRealmResult = AO__GetFunctionRealm(then["Callback"]);
    var getThenRealmResult_flag = ENUM__normal;
  }
  catch(_getThenRealmResult_err)
  {
    getThenRealmResult = _getThenRealmResult_err;
    var getThenRealmResult_flag = ENUM__throw;
  }

  if ((getThenRealmResult_flag === ENUM__normal))
  {
    var thenRealm = getThenRealmResult;
  }
  else
  {
    var thenRealm = IN__Global;
  }

  return {"Job": job, "Realm": thenRealm};
}
