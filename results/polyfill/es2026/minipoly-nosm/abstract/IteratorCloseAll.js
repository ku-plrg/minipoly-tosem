"use strict";

var AO__IteratorClose = require("./IteratorClose");
var ENUM__normal = require("../internal/Enum")("normal");
var ENUM__return = require("../internal/Enum")("return");
var ENUM__throw = require("../internal/Enum")("throw");
var IN__ReturnCompletion = require("../internal/ReturnCompletion");

module.exports = function _self(iters, completion_flag, completion) {
  for (var _x0 = iters.length - 1; _x0 >=0; _x0--)
  {
    var iter = iters[_x0];
    try
    {
      completion = AO__IteratorClose(iter, completion_flag, completion);
      var completion_flag = ENUM__normal;
      if (completion instanceof IN__ReturnCompletion) { completion_flag = ENUM__return; completion = completion.value; }
    }
    catch(_completion_err)
    {
      completion = _completion_err;
      var completion_flag = ENUM__throw;
    }

  }

  if ((completion_flag === ENUM__throw))
  {
    throw completion;
  }
  else
  {
    return ((completion_flag === ENUM__return)) ? IN__ReturnCompletion(completion) : completion;
  }

}
