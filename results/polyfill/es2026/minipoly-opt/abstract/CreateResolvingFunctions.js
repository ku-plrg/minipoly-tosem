"use strict";

var AO__CreateBuiltinFunction = require("./manual/CreateBuiltinFunction");
var AO__FulfillPromise = require("./FulfillPromise");
var AO__Get = require("./Get");
var AO__HostEnqueuePromiseJob = require("./manual/HostEnqueuePromiseJob");
var AO__HostMakeJobCallback = require("./HostMakeJobCallback");
var AO__IsCallable = require("./manual/IsCallable");
var AO__IsObject = require("./manual/IsObject");
var AO__NewPromiseResolveThenableJob = require("./NewPromiseResolveThenableJob");
var AO__RejectPromise = require("./RejectPromise");
var AO__SameValue = require("./manual/SameValue");
var ENUM__empty = require("../internal/Enum")("empty");
var ENUM__normal = require("../internal/Enum")("normal");
var ENUM__throw = require("../internal/Enum")("throw");

module.exports = function _self(toResolve) {
  var promiseOrEmpty = {"Value": toResolve};
  var resolveSteps = (() => {var _self = (resolution) => {
  if ((promiseOrEmpty["Value"] === ENUM__empty))
  {
    return undefined;
  }

  var promise = promiseOrEmpty["Value"];
  promiseOrEmpty["Value"] = ENUM__empty;
  if ((AO__SameValue(resolution, promise) === true))
  {
    var selfResolutionError = new TypeError();
    AO__RejectPromise(promise, selfResolutionError);
    return undefined;
  }

  if (!(AO__IsObject(resolution)))
  {
    AO__FulfillPromise(promise, resolution);
    return undefined;
  }

  try
  {
    var then = AO__Get(resolution, "then");
    var then_flag = ENUM__normal;
  }
  catch(_then_err)
  {
    then = _then_err;
    var then_flag = ENUM__throw;
  }

  if ((then_flag !== ENUM__normal))
  {
    AO__RejectPromise(promise, then);
    return undefined;
  }

  var thenAction = then;
  if ((AO__IsCallable(thenAction) === false))
  {
    AO__FulfillPromise(promise, resolution);
    return undefined;
  }

  var thenJobCallback = AO__HostMakeJobCallback(thenAction);
  var job = AO__NewPromiseResolveThenableJob(promise, resolution, thenJobCallback);
  AO__HostEnqueuePromiseJob(job["Job"], job["Realm"]);
  return undefined;
}
; return _self;})();
  var resolve = AO__CreateBuiltinFunction(resolveSteps, 1, "", []);
  var rejectSteps = (() => {var _self = (reason) => {
  if ((promiseOrEmpty["Value"] === ENUM__empty))
  {
    return undefined;
  }

  var promise = promiseOrEmpty["Value"];
  promiseOrEmpty["Value"] = ENUM__empty;
  AO__RejectPromise(promise, reason);
  return undefined;
}
; return _self;})();
  var reject = AO__CreateBuiltinFunction(rejectSteps, 1, "", []);
  return {"Resolve": resolve, "Reject": reject};
}
