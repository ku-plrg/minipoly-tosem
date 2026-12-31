var AO__Get = require("../Get");
var AO__IsCallable = require("./IsCallable");
var AO__IsObject = require("./IsObject");
var AO__SameValue = require("./SameValue");

// captured when loaded: a script may replace the global later
var $getPrototypeOf = Object.getPrototypeOf;


// https://tc39.es/ecma262/#sec-ordinaryhasinstance
//
// Hand-written because step 6.a calls the internal method O.[[GetPrototypeOf]](),
// which JS reaches through Object.getPrototypeOf.
function AO__OrdinaryHasInstance(C, O) {
  "use strict";

  // 1. If IsCallable(C) is false, return false.
  if (AO__IsCallable(C) === false) return false;

  // 2. If C has a [[BoundTargetFunction]] internal slot, then
  //   a. Let BC be C.[[BoundTargetFunction]].
  //   b. Return ? InstanceofOperator(O, BC).
  // TODO: JS cannot see the slot of a host bound function, so this step is
  // skipped: such a C has no "prototype" and throws at step 5 instead.

  // 3. If O is not an Object, return false.
  if (!AO__IsObject(O)) return false;

  // 4. Let P be ? Get(C, "prototype").
  var P = AO__Get(C, "prototype");

  // 5. If P is not an Object, throw a TypeError exception.
  if (!AO__IsObject(P)) throw new TypeError();

  // 6. Repeat,
  while (true) {
    // a. Set O to ? O.[[GetPrototypeOf]]().
    O = $getPrototypeOf(O);
    // b. If O is null, return false.
    if (O === null) return false;
    // c. If SameValue(P, O) is true, return true.
    if (AO__SameValue(P, O) === true) return true;
  }
}

module.exports = AO__OrdinaryHasInstance;
