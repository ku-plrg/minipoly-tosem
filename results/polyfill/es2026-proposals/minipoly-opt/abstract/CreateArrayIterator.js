"use strict";

var AO__OrdinaryObjectCreate = require("./manual/OrdinaryObjectCreate");
var IN__ArrayIteratorPrototype = require("../internal/ArrayIteratorPrototype");
var IN__SlotsOf = require("../internal/SlotsOf");

module.exports = function _self(array, kind) {
  var iterator = AO__OrdinaryObjectCreate(IN__ArrayIteratorPrototype, ["IteratedArrayLike", "ArrayLikeNextIndex", "ArrayLikeIterationKind"]);
  IN__SlotsOf(iterator)["IteratedArrayLike"] = array;
  IN__SlotsOf(iterator)["ArrayLikeNextIndex"] = 0;
  IN__SlotsOf(iterator)["ArrayLikeIterationKind"] = kind;
  return iterator;
}
