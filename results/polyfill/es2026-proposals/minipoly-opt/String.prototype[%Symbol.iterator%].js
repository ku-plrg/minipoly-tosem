"use strict";

var AO__CodePointAt = require("./abstract/manual/CodePointAt");
var AO__CreateIteratorFromClosure = require("./abstract/CreateIteratorFromClosure");
var AO__CreateIteratorResultObject = require("./abstract/CreateIteratorResultObject");
var AO__GeneratorYield = require("./abstract/GeneratorYield");
var AO__RequireObjectCoercible = require("./abstract/RequireObjectCoercible");
var AO__ToString = require("./abstract/manual/ToString");
var ENUM__return = require("./internal/Enum")("return");
var ENUM__throw = require("./internal/Enum")("throw");
var ENUM__unused = require("./internal/Enum")("unused");
var IN__StringIteratorPrototype = require("./internal/StringIteratorPrototype");
var IN__SubString = require("./internal/SubString");

if (!String.prototype[Symbol.iterator]) {
  Object.defineProperty(String.prototype, Symbol.iterator, {
    value: ({ [Symbol.iterator]() {
    var O = this;
    AO__RequireObjectCoercible(O);
    var s = AO__ToString(O);
    var closure = (() => {
  var _pc = 0;
  var len, position, cp, nextIndex, resultString;
  var _self = function (_resumeType, _resumeValue) {
    while (true)
    {
      switch (_pc)
      {
        case 0:
          len = s.length;
          position = 0;

        case 1:
          if (!((position < len))) { _pc = 3; continue; }
          cp = AO__CodePointAt(s, position);
          nextIndex = (position + cp["CodeUnitCount"]);
          resultString = IN__SubString(s, position, nextIndex);
          position = nextIndex;
          _pc = 2;
          return { suspended: true, value: AO__GeneratorYield(AO__CreateIteratorResultObject(resultString, false)) };

        case 2:
          if (_resumeType === ENUM__throw) throw _resumeValue;
          if (_resumeType === ENUM__return) return { suspended: false, value: _resumeValue, ret: true };
          _pc = 1; continue;

        case 3:
          return { suspended: false, value: ENUM__unused };

        default:
          throw new Error("minipoly: unreachable state " + _pc);

      }
    }

  }
  ; return _self;})();
    return AO__CreateIteratorFromClosure(closure, "%StringIteratorPrototype%", IN__StringIteratorPrototype);
  }
   })[Symbol.iterator],
    writable: true,
    enumerable: false,
    configurable: true,
  });
}
