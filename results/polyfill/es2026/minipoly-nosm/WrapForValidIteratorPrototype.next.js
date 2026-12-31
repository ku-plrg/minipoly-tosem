"use strict";

var AO__Call = require("./abstract/Call");
var IN__SlotsOf = require("./internal/SlotsOf");
var IN__ThrowTypeError = require("./internal/ThrowTypeError");
var IN__WrapForValidIteratorPrototype = require("./internal/WrapForValidIteratorPrototype");

if (!IN__WrapForValidIteratorPrototype.next) {
  Object.defineProperty(IN__WrapForValidIteratorPrototype, "next", {
    value: ({ next() {
    var O = this;
    ("Iterated" in IN__SlotsOf(O, true) || IN__ThrowTypeError());
    var iteratorRecord = IN__SlotsOf(O)["Iterated"];
    return AO__Call(iteratorRecord["NextMethod"], iteratorRecord["Iterator"]);
  }
   }).next,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
