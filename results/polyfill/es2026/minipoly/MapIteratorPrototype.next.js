"use strict";

var AO__GeneratorResume = require("./abstract/GeneratorResume");
var ENUM__empty = require("./internal/Enum")("empty");
var IN__MapIteratorPrototype = require("./internal/MapIteratorPrototype");

if (!IN__MapIteratorPrototype.next) {
  Object.defineProperty(IN__MapIteratorPrototype, "next", {
    value: ({ next() {
    return AO__GeneratorResume(this, ENUM__empty, "%MapIteratorPrototype%");
  }
   }).next,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
