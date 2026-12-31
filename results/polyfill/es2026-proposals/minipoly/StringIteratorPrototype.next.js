"use strict";

var AO__GeneratorResume = require("./abstract/GeneratorResume");
var ENUM__empty = require("./internal/Enum")("empty");
var IN__StringIteratorPrototype = require("./internal/StringIteratorPrototype");

if (!IN__StringIteratorPrototype.next) {
  Object.defineProperty(IN__StringIteratorPrototype, "next", {
    value: ({ next() {
    return AO__GeneratorResume(this, ENUM__empty, "%StringIteratorPrototype%");
  }
   }).next,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
