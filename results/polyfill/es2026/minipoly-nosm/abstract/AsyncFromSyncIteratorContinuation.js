"use strict";

var AO__Call = require("./Call");
var AO__CreateBuiltinFunction = require("./manual/CreateBuiltinFunction");
var AO__CreateIteratorResultObject = require("./CreateIteratorResultObject");
var AO__IteratorClose = require("./IteratorClose");
var AO__IteratorComplete = require("./IteratorComplete");
var AO__IteratorValue = require("./IteratorValue");
var AO__PerformPromiseThen = require("./PerformPromiseThen");
var AO__PromiseResolve = require("./PromiseResolve");
var ENUM__normal = require("../internal/Enum")("normal");
var ENUM__return = require("../internal/Enum")("return");
var ENUM__throw = require("../internal/Enum")("throw");
var IN__ReturnCompletion = require("../internal/ReturnCompletion");

module.exports = function _self(result, promiseCapability, syncIteratorRecord, closeOnRejection) {
  try
  {
    var done = AO__IteratorComplete(result);
    var done_flag = ENUM__normal;
  }
  catch(_done_err)
  {
    done = _done_err;
    var done_flag = ENUM__throw;
  }

  if ((done_flag !== ENUM__normal))
  {
    AO__Call(promiseCapability["Reject"], undefined, [done]);
    return promiseCapability["Promise"];
  }

  done = done;
  try
  {
    var value = AO__IteratorValue(result);
    var value_flag = ENUM__normal;
  }
  catch(_value_err)
  {
    value = _value_err;
    var value_flag = ENUM__throw;
  }

  if ((value_flag !== ENUM__normal))
  {
    AO__Call(promiseCapability["Reject"], undefined, [value]);
    return promiseCapability["Promise"];
  }

  value = value;
  try
  {
    var valueWrapper = AO__PromiseResolve(Promise, value);
    var valueWrapper_flag = ENUM__normal;
  }
  catch(_valueWrapper_err)
  {
    valueWrapper = _valueWrapper_err;
    var valueWrapper_flag = ENUM__throw;
  }

  if (((valueWrapper_flag !== ENUM__normal) && ((done === false) && (closeOnRejection === true))))
  {
    try
    {
      valueWrapper = AO__IteratorClose(syncIteratorRecord, valueWrapper_flag, valueWrapper);
      var valueWrapper_flag = ENUM__normal;
      if (valueWrapper instanceof IN__ReturnCompletion) { valueWrapper_flag = ENUM__return; valueWrapper = valueWrapper.value; }
    }
    catch(_valueWrapper_err)
    {
      valueWrapper = _valueWrapper_err;
      var valueWrapper_flag = ENUM__throw;
    }

  }

  if ((valueWrapper_flag !== ENUM__normal))
  {
    AO__Call(promiseCapability["Reject"], undefined, [valueWrapper]);
    return promiseCapability["Promise"];
  }

  valueWrapper = valueWrapper;
  var unwrap = (() => {var _self = (v) => {
  return AO__CreateIteratorResultObject(v, done);
}
; return _self;})();
  var onFulfilled = AO__CreateBuiltinFunction(unwrap, 1, "", []);
  if (((done === true) || (closeOnRejection === false)))
  {
    var onRejected = undefined;
  }
  else
  {
    var closeIterator = (() => {var _self = (error) => {
  var _x0 = AO__IteratorClose(syncIteratorRecord, ENUM__throw, error);
  return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
}
; return _self;})();
    var onRejected = AO__CreateBuiltinFunction(closeIterator, 1, "", []);
  }

  AO__PerformPromiseThen(valueWrapper, onFulfilled, onRejected, promiseCapability);
  return promiseCapability["Promise"];
}
