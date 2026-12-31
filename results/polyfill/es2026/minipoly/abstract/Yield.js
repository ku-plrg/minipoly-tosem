"use strict";

var AO__AsyncGeneratorYield = require("./manual/AsyncGeneratorYield");
var AO__Await = require("./Await");
var AO__CreateIteratorResultObject = require("./CreateIteratorResultObject");
var AO__GeneratorYield = require("./GeneratorYield");
var AO__GetGeneratorKind = require("./GetGeneratorKind");
var ENUM__async = require("../internal/Enum")("async");
var ENUM__return = require("../internal/Enum")("return");
var ENUM__throw = require("../internal/Enum")("throw");

module.exports = function _self(value) {
  return (() => {
var _pc = 0;
var generatorKind, _paused1, _paused;
return (_resumeType, _resumeValue) => {
  while (true)
  {
    switch (_pc)
    {
      case 0:
        generatorKind = AO__GetGeneratorKind();
        if (!((generatorKind === ENUM__async))) { _pc = 3; continue; }
        try { _paused = AO__Await(value); } catch (_e) { _resumeType = ENUM__throw; _resumeValue = _e; _pc = 1; continue; }
        _pc = 1;
        return { suspended: true, value: _paused };

      case 1:
        if (_resumeType === ENUM__throw) throw _resumeValue;
        _paused1 = _resumeValue;
        _pc = 2;
        return { suspended: true, value: AO__AsyncGeneratorYield(_paused1) };

      case 2:
        if (_resumeType === ENUM__throw) throw _resumeValue;
        if (_resumeType === ENUM__return) return { suspended: false, value: _resumeValue, ret: true };
        return { suspended: false, value: _resumeValue };

      case 3:
        _pc = 4;
        return { suspended: true, value: AO__GeneratorYield(AO__CreateIteratorResultObject(value, false)) };

      case 4:
        if (_resumeType === ENUM__throw) throw _resumeValue;
        if (_resumeType === ENUM__return) return { suspended: false, value: _resumeValue, ret: true };
        return { suspended: false, value: _resumeValue };

      default:
        throw new Error("minipoly: unreachable state " + _pc);

    }
  }

}
;})();
}
