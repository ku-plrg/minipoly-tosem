"use strict";

var AO__Call = require("./abstract/Call");
var AO__CreateIteratorResultObject = require("./abstract/CreateIteratorResultObject");
var AO__GetMethod = require("./abstract/GetMethod");
var IN__SlotsOf = require("./internal/SlotsOf");
var IN__ThrowTypeError = require("./internal/ThrowTypeError");
var IN__WrapForValidIteratorPrototype = require("./internal/WrapForValidIteratorPrototype");

if (!IN__WrapForValidIteratorPrototype.return) {
  Object.defineProperty(IN__WrapForValidIteratorPrototype, "return", {
    value: ({ return() {
    var O = this;
    ("Iterated" in IN__SlotsOf(O, true) || IN__ThrowTypeError());
    var _slot1 = IN__SlotsOf(O)["Iterated"];
    var iterator = _slot1["Iterator"];
    var returnMethod = AO__GetMethod(iterator, "return");
    if ((returnMethod === undefined))
    {
      return AO__CreateIteratorResultObject(undefined, true);
    }

    return AO__Call(returnMethod, iterator);
  }
   }).return,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
