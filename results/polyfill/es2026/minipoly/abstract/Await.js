"use strict";

var AO__CreateBuiltinFunction = require("./manual/CreateBuiltinFunction");
var AO__PerformPromiseThen = require("./PerformPromiseThen");
var AO__PromiseResolve = require("./PromiseResolve");
var ENUM__empty = require("../internal/Enum")("empty");
var ENUM__normal = require("../internal/Enum")("normal");
var ENUM__throw = require("../internal/Enum")("throw");
var IN__Context = require("../internal/Context");

module.exports = function _self(value) {
  var asyncContext = IN__Context.running();
  var promise = AO__PromiseResolve(Promise, value);
  var fulfilledClosure = (() => {var _self = (v) => {
  var prevContext = IN__Context.running();
  IN__Context.push(asyncContext);
  IN__Context.resume(asyncContext, ENUM__normal, v);
  return undefined;
}
; return _self;})();
  var onFulfilled = AO__CreateBuiltinFunction(fulfilledClosure, 1, "", []);
  var rejectedClosure = (() => {var _self = (reason) => {
  var prevContext = IN__Context.running();
  IN__Context.push(asyncContext);
  IN__Context.resume(asyncContext, ENUM__throw, reason);
  return undefined;
}
; return _self;})();
  var onRejected = AO__CreateBuiltinFunction(rejectedClosure, 1, "", []);
  AO__PerformPromiseThen(promise, onFulfilled, onRejected);
  IN__Context.pop();
  var callerContext = IN__Context.running();
  return ENUM__empty;
}
