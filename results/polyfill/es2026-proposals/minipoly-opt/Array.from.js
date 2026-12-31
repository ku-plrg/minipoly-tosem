"use strict";

var AO__ArrayCreate = require("./abstract/manual/ArrayCreate");
var AO__Call = require("./abstract/Call");
var AO__Construct = require("./abstract/Construct");
var AO__CreateDataPropertyOrThrow = require("./abstract/CreateDataPropertyOrThrow");
var AO__GetIteratorFromMethod = require("./abstract/GetIteratorFromMethod");
var AO__GetMethod = require("./abstract/GetMethod");
var AO__IsCallable = require("./abstract/manual/IsCallable");
var AO__IsConstructor = require("./abstract/manual/IsConstructor");
var AO__IteratorClose = require("./abstract/IteratorClose");
var AO__IteratorStepValue = require("./abstract/IteratorStepValue");
var AO__Set = require("./abstract/Set");
var AO__ToObject = require("./abstract/manual/ToObject");
var AO__ToString = require("./abstract/manual/ToString");
var ENUM__done = require("./internal/Enum")("done");
var ENUM__normal = require("./internal/Enum")("normal");
var ENUM__throw = require("./internal/Enum")("throw");
var IN__GetIndex = require("./internal/GetIndex");
var IN__LengthOfArrayLike = require("./internal/LengthOfArrayLike");
var IN__ReturnCompletion = require("./internal/ReturnCompletion");
var SYMBOL__iterator = require("./internal/WellKnownSymbol")("iterator");

if (!Array.from) {
  Object.defineProperty(Array, "from", {
    value: ({ from(items) {
    var mapper = arguments.length > 1 ? arguments[1] : undefined;
    var thisArg = arguments.length > 2 ? arguments[2] : undefined;
    var C = this;
    if ((mapper === undefined))
    {
      var mapping = false;
    }
    else
    {
      if ((AO__IsCallable(mapper) === false))
      {
        throw new TypeError;
      }

      var mapping = true;
    }

    var usingIterator = AO__GetMethod(items, SYMBOL__iterator);
    if (!(usingIterator === undefined))
    {
      if ((AO__IsConstructor(C) === true))
      {
        var A = AO__Construct(C);
      }
      else
      {
        var A = AO__ArrayCreate(0);
      }

      var iteratorRecord = AO__GetIteratorFromMethod(items, usingIterator);
      var k = 0;
      while (true)
      {
        if ((k >= (Math.pow(2, 53) - 1)))
        {
          var error = new TypeError();
          var error_flag = ENUM__throw;
          var _x0 = AO__IteratorClose(iteratorRecord, error_flag, error);
          return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
        }

        var Pk = AO__ToString(k);
        var next = AO__IteratorStepValue(iteratorRecord);
        if ((next === ENUM__done))
        {
          AO__Set(A, "length", k, true);
          return A;
        }

        if ((mapping === true))
        {
          try
          {
            var mappedValue = AO__Call(mapper, thisArg, [next, k]);
            var mappedValue_flag = ENUM__normal;
          }
          catch(_mappedValue_err)
          {
            mappedValue = _mappedValue_err;
            var mappedValue_flag = ENUM__throw;
          }

          if ((mappedValue_flag !== ENUM__normal))
          {
            var _x1 = AO__IteratorClose(iteratorRecord, mappedValue_flag, mappedValue);
            return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
          }

          mappedValue = mappedValue;
        }
        else
        {
          var mappedValue = next;
        }

        try
        {
          var defineStatus = AO__CreateDataPropertyOrThrow(A, Pk, mappedValue);
          var defineStatus_flag = ENUM__normal;
        }
        catch(_defineStatus_err)
        {
          defineStatus = _defineStatus_err;
          var defineStatus_flag = ENUM__throw;
        }

        if ((defineStatus_flag !== ENUM__normal))
        {
          var _x2 = AO__IteratorClose(iteratorRecord, defineStatus_flag, defineStatus);
          return (_x2 instanceof IN__ReturnCompletion) ? _x2.value : _x2;
        }

        defineStatus = defineStatus;
        k = (k + 1);
      }

    }

    var arrayLike = AO__ToObject(items);
    var len = IN__LengthOfArrayLike(arrayLike);
    if ((AO__IsConstructor(C) === true))
    {
      var A = AO__Construct(C, [len]);
    }
    else
    {
      var A = AO__ArrayCreate(len);
    }

    var k = 0;
    while ((k < len))
    {
      var Pk = AO__ToString(k);
      var kValue = IN__GetIndex(arrayLike, k);
      if ((mapping === true))
      {
        var mappedValue = AO__Call(mapper, thisArg, [kValue, k]);
      }
      else
      {
        var mappedValue = kValue;
      }

      AO__CreateDataPropertyOrThrow(A, Pk, mappedValue);
      k = (k + 1);
    }

    AO__Set(A, "length", len, true);
    return A;
  }
   }).from,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
