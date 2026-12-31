"use strict";

var AO__AddValueToKeyedGroup = require("./AddValueToKeyedGroup");
var AO__Call = require("./Call");
var AO__CanonicalizeKeyedCollectionKey = require("./CanonicalizeKeyedCollectionKey");
var AO__GetIterator = require("./GetIterator");
var AO__IsCallable = require("./manual/IsCallable");
var AO__IteratorClose = require("./IteratorClose");
var AO__IteratorStepValue = require("./IteratorStepValue");
var AO__RequireObjectCoercible = require("./RequireObjectCoercible");
var AO__ToPropertyKey = require("./ToPropertyKey");
var ENUM__done = require("../internal/Enum")("done");
var ENUM__normal = require("../internal/Enum")("normal");
var ENUM__property = require("../internal/Enum")("property");
var ENUM__sync = require("../internal/Enum")("sync");
var ENUM__throw = require("../internal/Enum")("throw");
var IN__ReturnCompletion = require("../internal/ReturnCompletion");

module.exports = function _self(items, callback, keyCoercion) {
  AO__RequireObjectCoercible(items);
  if ((AO__IsCallable(callback) === false))
  {
    throw new TypeError;
  }

  var groups = [];
  var iteratorRecord = AO__GetIterator(items, ENUM__sync);
  var k = 0;
  while (true)
  {
    if ((k >= (Math.pow(2, 53) - 1)))
    {
      var error = new TypeError();
      var error_flag = ENUM__throw;
      var _x0 = AO__IteratorClose(iteratorRecord, error_flag, error);
      return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
    }

    var next = AO__IteratorStepValue(iteratorRecord);
    if ((next === ENUM__done))
    {
      return groups;
    }

    var value = next;
    try
    {
      var key = AO__Call(callback, undefined, [value, k]);
      var key_flag = ENUM__normal;
    }
    catch(_key_err)
    {
      key = _key_err;
      var key_flag = ENUM__throw;
    }

    if ((key_flag !== ENUM__normal))
    {
      var _x1 = AO__IteratorClose(iteratorRecord, key_flag, key);
      return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
    }

    key = key;
    if ((keyCoercion === ENUM__property))
    {
      try
      {
        key = AO__ToPropertyKey(key);
        var key_flag = ENUM__normal;
      }
      catch(_key_err)
      {
        key = _key_err;
        var key_flag = ENUM__throw;
      }

      if ((key_flag !== ENUM__normal))
      {
        var _x2 = AO__IteratorClose(iteratorRecord, key_flag, key);
        return (_x2 instanceof IN__ReturnCompletion) ? _x2.value : _x2;
      }

      key = key;
    }
    else
    {
      key = AO__CanonicalizeKeyedCollectionKey(key);
    }

    AO__AddValueToKeyedGroup(groups, key, value);
    k = (k + 1);
  }

}
