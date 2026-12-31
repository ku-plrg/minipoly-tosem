"use strict";

var AO__CreateArrayFromList = require("./abstract/CreateArrayFromList");
var AO__CreateIteratorResultObject = require("./abstract/CreateIteratorResultObject");
var AO__Get = require("./abstract/Get");
var AO__IsObject = require("./abstract/manual/IsObject");
var AO__IsTypedArrayOutOfBounds = require("./abstract/IsTypedArrayOutOfBounds");
var AO__LengthOfArrayLike = require("./abstract/LengthOfArrayLike");
var AO__MakeTypedArrayWithBufferWitnessRecord = require("./abstract/MakeTypedArrayWithBufferWitnessRecord");
var AO__ToString = require("./abstract/manual/ToString");
var AO__TypedArrayLength = require("./abstract/TypedArrayLength");
var ENUM__key = require("./internal/Enum")("key");
var ENUM__seq_cst = require("./internal/Enum")("seq-cst");
var ENUM__value = require("./internal/Enum")("value");
var IN__ArrayIteratorPrototype = require("./internal/ArrayIteratorPrototype");
var IN__SlotsOf = require("./internal/SlotsOf");

if (!IN__ArrayIteratorPrototype.next) {
  Object.defineProperty(IN__ArrayIteratorPrototype, "next", {
    value: ({ next() {
    var O = this;
    if (!(AO__IsObject(O)))
    {
      throw new TypeError;
    }

    var _x0 = IN__SlotsOf(O);
    if (!(_x0 !== undefined && "IteratedArrayLike" in _x0 && "ArrayLikeNextIndex" in _x0 && "ArrayLikeIterationKind" in _x0)) throw new TypeError;
    var array = IN__SlotsOf(O)["IteratedArrayLike"];
    if ((array === undefined))
    {
      return AO__CreateIteratorResultObject(undefined, true);
    }

    var index = IN__SlotsOf(O)["ArrayLikeNextIndex"];
    var kind = IN__SlotsOf(O)["ArrayLikeIterationKind"];
    if (("TypedArrayName" in IN__SlotsOf(array, true)))
    {
      var taRecord = AO__MakeTypedArrayWithBufferWitnessRecord(array, ENUM__seq_cst);
      if ((AO__IsTypedArrayOutOfBounds(taRecord) === true))
      {
        throw new TypeError;
      }

      var len = AO__TypedArrayLength(taRecord);
    }
    else
    {
      var len = AO__LengthOfArrayLike(array);
    }

    if ((index >= len))
    {
      IN__SlotsOf(O)["IteratedArrayLike"] = undefined;
      return AO__CreateIteratorResultObject(undefined, true);
    }

    IN__SlotsOf(O)["ArrayLikeNextIndex"] = (index + 1);
    var indexNumber = index;
    if ((kind === ENUM__key))
    {
      var result = indexNumber;
    }
    else
    {
      var elementKey = AO__ToString(indexNumber);
      var elementValue = AO__Get(array, elementKey);
      if ((kind === ENUM__value))
      {
        var result = elementValue;
      }
      else
      {
        var result = AO__CreateArrayFromList([indexNumber, elementValue]);
      }

    }

    return AO__CreateIteratorResultObject(result, false);
  }
   }).next,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
