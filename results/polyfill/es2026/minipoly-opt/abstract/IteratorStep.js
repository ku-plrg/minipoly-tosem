"use strict";

var AO__IteratorComplete = require("./IteratorComplete");
var AO__IteratorNext = require("./IteratorNext");
var ENUM__done = require("../internal/Enum")("done");
var ENUM__normal = require("../internal/Enum")("normal");
var ENUM__throw = require("../internal/Enum")("throw");

module.exports = function _self(iteratorRecord) {
  var result = AO__IteratorNext(iteratorRecord);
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

  if ((done_flag === ENUM__throw))
  {
    iteratorRecord["Done"] = true;
    throw done;
  }

  done = done;
  if ((done === true))
  {
    iteratorRecord["Done"] = true;
    return ENUM__done;
  }

  return result;
}
