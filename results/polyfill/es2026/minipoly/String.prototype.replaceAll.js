"use strict";

var AO__Call = require("./abstract/Call");
var AO__Get = require("./abstract/Get");
var AO__GetMethod = require("./abstract/GetMethod");
var AO__GetSubstitution = require("./abstract/manual/GetSubstitution");
var AO__IsCallable = require("./abstract/manual/IsCallable");
var AO__IsObject = require("./abstract/manual/IsObject");
var AO__IsRegExp = require("./abstract/IsRegExp");
var AO__RequireObjectCoercible = require("./abstract/RequireObjectCoercible");
var AO__StringIndexOf = require("./abstract/StringIndexOf");
var AO__ToString = require("./abstract/manual/ToString");
var ENUM__not_found = require("./internal/Enum")("not-found");
var IN__Append = require("./internal/Append");
var IN__Contains = require("./internal/Contains");
var IN__SubString = require("./internal/SubString");
var SYMBOL__replace = require("./internal/WellKnownSymbol")("replace");

if (!String.prototype.replaceAll) {
  Object.defineProperty(String.prototype, "replaceAll", {
    value: ({ replaceAll(searchValue, replaceValue) {
    var O = this;
    AO__RequireObjectCoercible(O);
    if ((AO__IsObject(searchValue)))
    {
      var isRegExp = AO__IsRegExp(searchValue);
      if ((isRegExp === true))
      {
        var flags = AO__Get(searchValue, "flags");
        AO__RequireObjectCoercible(flags);
        if (!(IN__Contains(AO__ToString(flags), "g")))
        {
          throw new TypeError;
        }

      }

      var replacer = AO__GetMethod(searchValue, SYMBOL__replace);
      if (!(replacer === undefined))
      {
        return AO__Call(replacer, searchValue, [O, replaceValue]);
      }

    }

    var string = AO__ToString(O);
    var searchString = AO__ToString(searchValue);
    var functionalReplace = AO__IsCallable(replaceValue);
    if ((functionalReplace === false))
    {
      replaceValue = AO__ToString(replaceValue);
    }

    var searchLength = searchString.length;
    var advanceBy = Math.max(1, searchLength);
    var matchPositions = [];
    var position = AO__StringIndexOf(string, searchString, 0);
    while (!(position === ENUM__not_found))
    {
      IN__Append(matchPositions, position)
      position = AO__StringIndexOf(string, searchString, (position + advanceBy));
    }

    var endOfLastMatch = 0;
    var result = "";
    for (var _x0 = 0; _x0 < matchPositions.length; _x0++)
    {
      var p = matchPositions[_x0];
      var preserved = IN__SubString(string, endOfLastMatch, p);
      if ((functionalReplace === true))
      {
        var replacement = AO__ToString(AO__Call(replaceValue, undefined, [searchString, p, string]));
      }
      else
      {
        var captures = [];
        var replacement = AO__GetSubstitution(searchString, string, p, captures, undefined, replaceValue);
      }

      result = (result + preserved + replacement);
      endOfLastMatch = (p + searchLength);
    }

    if ((endOfLastMatch < string.length))
    {
      result = (result + IN__SubString(string, endOfLastMatch, ));
    }

    return result;
  }
   }).replaceAll,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
