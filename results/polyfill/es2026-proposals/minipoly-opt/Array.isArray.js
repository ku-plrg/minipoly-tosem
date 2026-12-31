"use strict";

var AO__IsArray = require("./abstract/manual/IsArray");

if (!Array.isArray) {
  Object.defineProperty(Array, "isArray", {
    value: ({ isArray(arg) {
    return AO__IsArray(arg);
  }
   }).isArray,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
