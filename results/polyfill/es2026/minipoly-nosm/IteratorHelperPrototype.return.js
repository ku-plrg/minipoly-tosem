"use strict";

var AO__CreateIteratorResultObject = require("./abstract/CreateIteratorResultObject");
var AO__GeneratorResumeAbrupt = require("./abstract/GeneratorResumeAbrupt");
var AO__IteratorCloseAll = require("./abstract/IteratorCloseAll");
var ENUM__completed = require("./internal/Enum")("completed");
var ENUM__normal = require("./internal/Enum")("normal");
var ENUM__return = require("./internal/Enum")("return");
var ENUM__suspended_start = require("./internal/Enum")("suspended-start");
var ENUM__unused = require("./internal/Enum")("unused");
var IN__IteratorHelperPrototype = require("./internal/IteratorHelperPrototype");
var IN__ReturnCompletion = require("./internal/ReturnCompletion");
var IN__SlotsOf = require("./internal/SlotsOf");
var IN__ThrowTypeError = require("./internal/ThrowTypeError");

if (!IN__IteratorHelperPrototype.return) {
  Object.defineProperty(IN__IteratorHelperPrototype, "return", {
    value: ({ return() {
    var O = this;
    ("UnderlyingIterators" in IN__SlotsOf(O, true) || IN__ThrowTypeError());
    if ((IN__SlotsOf(O)["GeneratorState"] === ENUM__suspended_start))
    {
      IN__SlotsOf(O)["GeneratorState"] = ENUM__completed;
      var _ret1 = AO__IteratorCloseAll(IN__SlotsOf(O)["UnderlyingIterators"], ENUM__normal, ENUM__unused);
      if (_ret1 instanceof IN__ReturnCompletion) return _ret1.value;
      return AO__CreateIteratorResultObject(undefined, true);
    }

    var C = undefined;
    var C_flag = ENUM__return;
    return AO__GeneratorResumeAbrupt(O, C_flag, C, "Iterator Helper");
  }
   }).return,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
