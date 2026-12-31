"use strict";

var AO__ArrayCreate = require("./abstract/manual/ArrayCreate");
var AO__CompareArrayElements = require("./abstract/CompareArrayElements");
var AO__CreateDataPropertyOrThrow = require("./abstract/CreateDataPropertyOrThrow");
var AO__IsCallable = require("./abstract/manual/IsCallable");
var AO__SortIndexedProperties = require("./abstract/manual/SortIndexedProperties");
var AO__ToObject = require("./abstract/manual/ToObject");
var AO__ToString = require("./abstract/manual/ToString");
var ENUM__read_through_holes = require("./internal/Enum")("read-through-holes");
var IN__LengthOfArrayLike = require("./internal/LengthOfArrayLike");
var IN__ReturnCompletion = require("./internal/ReturnCompletion");

if (!Array.prototype.toSorted) {
  Object.defineProperty(Array.prototype, "toSorted", {
    value: ({ toSorted(comparator) {
    if ((!(comparator === undefined) && (AO__IsCallable(comparator) === false)))
    {
      throw new TypeError;
    }

    var O = AO__ToObject(this);
    var len = IN__LengthOfArrayLike(O);
    var A = AO__ArrayCreate(len);
    var SortCompare = (() => {var _self = (x, y) => {
    var _x0 = AO__CompareArrayElements(x, y, comparator);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }
  ; return _self;})();
    var sortedList = AO__SortIndexedProperties(O, len, SortCompare, ENUM__read_through_holes);
    var j = 0;
    while ((j < len))
    {
      AO__CreateDataPropertyOrThrow(A, AO__ToString(j), sortedList[j]);
      j = (j + 1);
    }

    return A;
  }
   }).toSorted,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
