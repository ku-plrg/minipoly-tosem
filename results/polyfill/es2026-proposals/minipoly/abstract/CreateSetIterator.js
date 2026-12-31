"use strict";

var AO__CreateArrayFromList = require("./CreateArrayFromList");
var AO__CreateIteratorFromClosure = require("./CreateIteratorFromClosure");
var AO__CreateIteratorResultObject = require("./CreateIteratorResultObject");
var AO__GeneratorYield = require("./GeneratorYield");
var ENUM__empty = require("../internal/Enum")("empty");
var ENUM__key_value = require("../internal/Enum")("key+value");
var ENUM__return = require("../internal/Enum")("return");
var ENUM__throw = require("../internal/Enum")("throw");
var ENUM__unused = require("../internal/Enum")("unused");
var IN__SetIteratorPrototype = require("../internal/SetIteratorPrototype");
var IN__SlotsOf = require("../internal/SlotsOf");
var IN__ThrowTypeError = require("../internal/ThrowTypeError");

module.exports = function _self(set, kind) {
  var _slots_set = IN__SlotsOf(set, true);
  ("SetData" in _slots_set || IN__ThrowTypeError());
  var closure = (() => {
var _pc = 0;
var index, entries, numEntries, e, result;
var _self = function (_resumeType, _resumeValue) {
  while (true)
  {
    switch (_pc)
    {
      case 0:
        index = 0;
        entries = _slots_set["SetData"];
        numEntries = entries.length;

      case 1:
        if (!((index < numEntries))) { _pc = 7; continue; }
        e = entries[index];
        index = (index + 1);
        if (!(!(e === ENUM__empty))) { _pc = 6; continue; }
        if (!((kind === ENUM__key_value))) { _pc = 3; continue; }
        result = AO__CreateArrayFromList([e, e]);
        _pc = 2;
        return { suspended: true, value: AO__GeneratorYield(AO__CreateIteratorResultObject(result, false)) };

      case 2:
        if (_resumeType === ENUM__throw) throw _resumeValue;
        if (_resumeType === ENUM__return) return { suspended: false, value: _resumeValue, ret: true };
        _pc = 5; continue;

      case 3:
        _pc = 4;
        return { suspended: true, value: AO__GeneratorYield(AO__CreateIteratorResultObject(e, false)) };

      case 4:
        if (_resumeType === ENUM__throw) throw _resumeValue;
        if (_resumeType === ENUM__return) return { suspended: false, value: _resumeValue, ret: true };

      case 5:
        numEntries = entries.length;

      case 6:
        _pc = 1; continue;

      case 7:
        return { suspended: false, value: ENUM__unused };

      default:
        throw new Error("minipoly: unreachable state " + _pc);

    }
  }

}
; return _self;})();
  return AO__CreateIteratorFromClosure(closure, "%SetIteratorPrototype%", IN__SetIteratorPrototype);
}
