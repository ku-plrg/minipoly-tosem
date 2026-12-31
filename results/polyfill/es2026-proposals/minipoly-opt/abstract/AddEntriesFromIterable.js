"use strict";

var AO__Call = require("./Call");
var AO__Get = require("./Get");
var AO__GetIterator = require("./GetIterator");
var AO__IsObject = require("./manual/IsObject");
var AO__IteratorClose = require("./IteratorClose");
var AO__IteratorStepValue = require("./IteratorStepValue");
var ENUM__done = require("../internal/Enum")("done");
var ENUM__normal = require("../internal/Enum")("normal");
var ENUM__sync = require("../internal/Enum")("sync");
var ENUM__throw = require("../internal/Enum")("throw");
var IN__ReturnCompletion = require("../internal/ReturnCompletion");

module.exports = function _self(target, iterable, adder) {
  var iteratorRecord = AO__GetIterator(iterable, ENUM__sync);
  while (true)
  {
    var next = AO__IteratorStepValue(iteratorRecord);
    if ((next === ENUM__done))
    {
      return target;
    }

    if (!(AO__IsObject(next)))
    {
      var error = new TypeError();
      var error_flag = ENUM__throw;
      var _x0 = AO__IteratorClose(iteratorRecord, error_flag, error);
      return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
    }

    try
    {
      var k = AO__Get(next, "0");
      var k_flag = ENUM__normal;
    }
    catch(_k_err)
    {
      k = _k_err;
      var k_flag = ENUM__throw;
    }

    if ((k_flag !== ENUM__normal))
    {
      var _x1 = AO__IteratorClose(iteratorRecord, k_flag, k);
      return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
    }

    k = k;
    try
    {
      var v = AO__Get(next, "1");
      var v_flag = ENUM__normal;
    }
    catch(_v_err)
    {
      v = _v_err;
      var v_flag = ENUM__throw;
    }

    if ((v_flag !== ENUM__normal))
    {
      var _x2 = AO__IteratorClose(iteratorRecord, v_flag, v);
      return (_x2 instanceof IN__ReturnCompletion) ? _x2.value : _x2;
    }

    v = v;
    try
    {
      var status = AO__Call(adder, target, [k, v]);
      var status_flag = ENUM__normal;
    }
    catch(_status_err)
    {
      status = _status_err;
      var status_flag = ENUM__throw;
    }

    if ((status_flag !== ENUM__normal))
    {
      var _x3 = AO__IteratorClose(iteratorRecord, status_flag, status);
      return (_x3 instanceof IN__ReturnCompletion) ? _x3.value : _x3;
    }

    status = status;
  }

}
