var AO__IsCallable = require("./IsCallable");

// https://tc39.es/ecma262/multipage/abstract-operations.html#sec-isconstructor
//
// IsConstructor(argument) has no observable steps: it asks whether argument
// has a [[Construct]] internal method. A Proxy has [[Construct]] exactly when
// its target has, so `new` on a Proxy of argument whose construct trap returns
// at once throws a TypeError exactly when argument is not a constructor. The
// trap runs instead of argument's [[Construct]], so argument is neither called
// nor asked for its "prototype".
//
// (Probing with Reflect.construct(function () {}, [], argument) instead reads
// argument.prototype, which a getter could observe, and makes the engine build
// an object with argument as newTarget on every call, which in V8 grows slower
// the more it is done, to tens of microseconds per call.)
var $Proxy = Proxy;
var handler = {
  construct: function () {
    return handler;
  },
};

function AO__IsConstructor(argument) {
  if (!AO__IsCallable(argument)) return false;
  try {
    new (new $Proxy(argument, handler))();
  } catch (e) {
    return false;
  }
  return true;
}

module.exports = AO__IsConstructor;
