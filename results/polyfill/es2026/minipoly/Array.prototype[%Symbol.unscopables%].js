"use strict";

var AO__CreateDataPropertyOrThrow = require("./abstract/CreateDataPropertyOrThrow");
var AO__OrdinaryObjectCreate = require("./abstract/manual/OrdinaryObjectCreate");

if (!Array.prototype[Symbol.unscopables]) {
  Object.defineProperty(Array.prototype, Symbol.unscopables, {
    value: (function () {
    var unscopableList = AO__OrdinaryObjectCreate(null);
    AO__CreateDataPropertyOrThrow(unscopableList, "at", true);
    AO__CreateDataPropertyOrThrow(unscopableList, "copyWithin", true);
    AO__CreateDataPropertyOrThrow(unscopableList, "entries", true);
    AO__CreateDataPropertyOrThrow(unscopableList, "fill", true);
    AO__CreateDataPropertyOrThrow(unscopableList, "find", true);
    AO__CreateDataPropertyOrThrow(unscopableList, "findIndex", true);
    AO__CreateDataPropertyOrThrow(unscopableList, "findLast", true);
    AO__CreateDataPropertyOrThrow(unscopableList, "findLastIndex", true);
    AO__CreateDataPropertyOrThrow(unscopableList, "flat", true);
    AO__CreateDataPropertyOrThrow(unscopableList, "flatMap", true);
    AO__CreateDataPropertyOrThrow(unscopableList, "includes", true);
    AO__CreateDataPropertyOrThrow(unscopableList, "keys", true);
    AO__CreateDataPropertyOrThrow(unscopableList, "toReversed", true);
    AO__CreateDataPropertyOrThrow(unscopableList, "toSorted", true);
    AO__CreateDataPropertyOrThrow(unscopableList, "toSpliced", true);
    AO__CreateDataPropertyOrThrow(unscopableList, "values", true);
    return unscopableList;
  }
  )(),
    writable: false,
    enumerable: false,
    configurable: true,
  });
}
