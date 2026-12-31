"use strict";

var AO__Call = require("./Call");
var AO__GetFunctionRealm = require("./manual/GetFunctionRealm");
var AO__HostCallJobCallback = require("./HostCallJobCallback");
var ENUM__empty = require("../internal/Enum")("empty");
var ENUM__fulfill = require("../internal/Enum")("fulfill");
var ENUM__normal = require("../internal/Enum")("normal");
var ENUM__throw = require("../internal/Enum")("throw");
var IN__Global = require("../internal/Global");

module.exports = function _self(reaction, argument) {
  var job = (() => {var _self = () => {
  var promiseCapability = reaction["Capability"];
  var type = reaction["Type"];
  var handler = reaction["Handler"];
  if ((handler === ENUM__empty))
  {
    if ((type === ENUM__fulfill))
    {
      var handlerResult = argument;
      var handlerResult_flag = ENUM__normal;
    }
    else
    {
      var handlerResult = argument;
      var handlerResult_flag = ENUM__throw;
    }

  }
  else
  {
    try
    {
      var handlerResult = AO__HostCallJobCallback(handler, undefined, [argument]);
      var handlerResult_flag = ENUM__normal;
    }
    catch(_handlerResult_err)
    {
      handlerResult = _handlerResult_err;
      var handlerResult_flag = ENUM__throw;
    }

  }

  if ((promiseCapability === undefined))
  {
    return ENUM__empty;
  }

  if ((handlerResult_flag !== ENUM__normal))
  {
    return AO__Call(promiseCapability["Reject"], undefined, [handlerResult]);
  }

  return AO__Call(promiseCapability["Resolve"], undefined, [handlerResult]);
}
; return _self;})();
  var handlerRealm = null;
  if (!(reaction["Handler"] === ENUM__empty))
  {
    try
    {
      var getHandlerRealmResult = AO__GetFunctionRealm(reaction["Handler"]["Callback"]);
      var getHandlerRealmResult_flag = ENUM__normal;
    }
    catch(_getHandlerRealmResult_err)
    {
      getHandlerRealmResult = _getHandlerRealmResult_err;
      var getHandlerRealmResult_flag = ENUM__throw;
    }

    if ((getHandlerRealmResult_flag === ENUM__normal))
    {
      handlerRealm = getHandlerRealmResult;
    }
    else
    {
      handlerRealm = IN__Global;
    }

  }

  return {"Job": job, "Realm": handlerRealm};
}
