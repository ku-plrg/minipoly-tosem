"use strict";

var AO__Call = require("./Call");
var AO__CreateDataPropertyOrThrow = require("./CreateDataPropertyOrThrow");
var AO__FlattenIntoArray = function () { return require("./FlattenIntoArray").apply(this, arguments); };
var AO__Get = require("./Get");
var AO__HasProperty = require("./HasProperty");
var AO__IsArray = require("./manual/IsArray");
var AO__ToString = require("./manual/ToString");
var IN__LengthOfArrayLike = require("../internal/LengthOfArrayLike");

module.exports = function _self(target, source, sourceLen, start, depth) {
  var mapperFunctionIsPresent = arguments.length > 5;
  var mapperFunction = arguments.length > 5 ? arguments[5] : undefined;
  var thisArg = arguments.length > 6 ? arguments[6] : undefined;
  var targetIndex = start;
  var sourceIndex = 0;
  while ((sourceIndex < sourceLen))
  {
    var P = AO__ToString(sourceIndex);
    var exists = AO__HasProperty(source, P);
    if ((exists === true))
    {
      var element = AO__Get(source, P);
      if ((mapperFunctionIsPresent))
      {
        element = AO__Call(mapperFunction, thisArg, [element, sourceIndex, source]);
      }

      var shouldFlatten = false;
      if ((depth > 0))
      {
        shouldFlatten = AO__IsArray(element);
      }

      if ((shouldFlatten === true))
      {
        if ((depth === Infinity))
        {
          var newDepth = Infinity;
        }
        else
        {
          var newDepth = (depth - 1);
        }

        var elementLen = IN__LengthOfArrayLike(element);
        targetIndex = AO__FlattenIntoArray(target, element, elementLen, targetIndex, newDepth);
      }
      else
      {
        if ((targetIndex >= (Math.pow(2, 53) - 1)))
        {
          throw new TypeError;
        }

        AO__CreateDataPropertyOrThrow(target, AO__ToString(targetIndex), element);
        targetIndex = (targetIndex + 1);
      }

    }

    sourceIndex = (sourceIndex + 1);
  }

  return targetIndex;
}
