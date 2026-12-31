"use strict";

var AO__CreateArrayFromList = require("./CreateArrayFromList");
var AO__CreateIteratorFromClosure = require("./CreateIteratorFromClosure");
var AO__CreateIteratorResultObject = require("./CreateIteratorResultObject");
var AO__GeneratorYield = require("./GeneratorYield");
var ENUM__empty = require("../internal/Enum")("empty");
var ENUM__key = require("../internal/Enum")("key");
var ENUM__return = require("../internal/Enum")("return");
var ENUM__throw = require("../internal/Enum")("throw");
var ENUM__unused = require("../internal/Enum")("unused");
var ENUM__value = require("../internal/Enum")("value");
var IN__MapIteratorPrototype = require("../internal/MapIteratorPrototype");
var IN__SlotsOf = require("../internal/SlotsOf");
var IN__ThrowTypeError = require("../internal/ThrowTypeError");

module.exports = function _self(map, kind) {
  var _slots_map = IN__SlotsOf(map, true);
  ("MapData" in _slots_map || IN__ThrowTypeError());
  var closure = (() => {
var _pc = 0;
var entries, index, numEntries, e, result;
var _self = function (_resumeType, _resumeValue) {
  while (true)
  {
    switch (_pc)
    {
      case 0:
        entries = _slots_map["MapData"];
        index = 0;
        numEntries = entries.length;

      case 1:
        if (!((index < numEntries))) { _pc = 4; continue; }
        e = entries[index];
        index = (index + 1);
        if (!(!(e["Key"] === ENUM__empty))) { _pc = 3; continue; }
        if ((kind === ENUM__key))
        {
          result = e["Key"];
        }
        else
        {
          if ((kind === ENUM__value))
          {
            result = e["Value"];
          }
          else
          {
            result = AO__CreateArrayFromList([e["Key"], e["Value"]]);
          }

        }

        _pc = 2;
        return { suspended: true, value: AO__GeneratorYield(AO__CreateIteratorResultObject(result, false)) };

      case 2:
        if (_resumeType === ENUM__throw) throw _resumeValue;
        if (_resumeType === ENUM__return) return { suspended: false, value: _resumeValue, ret: true };
        numEntries = entries.length;

      case 3:
        _pc = 1; continue;

      case 4:
        return { suspended: false, value: ENUM__unused };

      default:
        throw new Error("minipoly: unreachable state " + _pc);

    }
  }

}
; return _self;})();
  return AO__CreateIteratorFromClosure(closure, "%MapIteratorPrototype%", IN__MapIteratorPrototype);
}
