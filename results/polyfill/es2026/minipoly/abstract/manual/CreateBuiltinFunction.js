var IN__SlotInit = require("../../internal/SlotInit");

// captured when loaded: a script may replace the global later
var $defineProperty = Object.defineProperty;


function AO__CreateBuiltinFunction(behaviour, length, name, additionalInternalSlotsList) {
  var func = behaviour;

  IN__SlotInit(func, additionalInternalSlotsList || []);
  try {
    $defineProperty(func, "name", {
      value: name,
      configurable: true,
      writable: false,
      enumerable: false
    });
  } catch (err) { }
  try {
    $defineProperty(func, "length", {
      value: length,
      configurable: true,
      writable: false,
      enumerable: false
    });
  } catch (err) { }
  return func;
}

module.exports = AO__CreateBuiltinFunction;
