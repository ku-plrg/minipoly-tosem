"use strict";

var AO__CreateAsyncFromSyncIterator = require("./CreateAsyncFromSyncIterator");
var AO__GetIteratorFromMethod = require("./GetIteratorFromMethod");
var AO__GetMethod = require("./GetMethod");
var ENUM__async = require("../internal/Enum")("async");
var SYMBOL__asyncIterator = require("../internal/WellKnownSymbol")("asyncIterator");
var SYMBOL__iterator = require("../internal/WellKnownSymbol")("iterator");

module.exports = function _self(obj, kind) {
  if ((kind === ENUM__async))
  {
    var method = AO__GetMethod(obj, SYMBOL__asyncIterator);
    if ((method === undefined))
    {
      var syncMethod = AO__GetMethod(obj, SYMBOL__iterator);
      if ((syncMethod === undefined))
      {
        throw new TypeError;
      }

      var syncIteratorRecord = AO__GetIteratorFromMethod(obj, syncMethod);
      return AO__CreateAsyncFromSyncIterator(syncIteratorRecord);
    }

  }
  else
  {
    var method = AO__GetMethod(obj, SYMBOL__iterator);
  }

  if ((method === undefined))
  {
    throw new TypeError;
  }

  return AO__GetIteratorFromMethod(obj, method);
}
