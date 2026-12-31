"use strict";

var AO__GeneratorResume = require("./abstract/GeneratorResume");
var ENUM__empty = require("./internal/Enum")("empty");
var IN__SetIteratorPrototype = require("./internal/SetIteratorPrototype");

if (!IN__SetIteratorPrototype.next) {
  Object.defineProperty(IN__SetIteratorPrototype, "next", {
    value: ({ next() {
    return AO__GeneratorResume(this, ENUM__empty, "%SetIteratorPrototype%");
  }
   }).next,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
