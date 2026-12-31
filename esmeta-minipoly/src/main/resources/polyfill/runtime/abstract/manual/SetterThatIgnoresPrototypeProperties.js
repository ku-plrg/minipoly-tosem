var AO__CreateDataPropertyOrThrow = require("./CreateDataPropertyOrThrow");
var AO__IsObject = require("./IsObject");
var AO__SameValue = require("./SameValue");
var AO__Set = require("./Set");
var ENUM__unused = require("../../internal/Enum")("unused");

// captured when loaded: a script may replace the global later
var $getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;


// https://tc39.es/ecma262/#sec-SetterThatIgnoresPrototypeProperties
//
// Hand-written because step 3 calls the internal method
// thisValue.[[GetOwnProperty]](p), which JS reaches through
// Object.getOwnPropertyDescriptor.
function AO__SetterThatIgnoresPrototypeProperties(thisValue, home, p, v) {
  "use strict";

  // 1. If thisValue is not an Object, then
  //   a. Throw a TypeError exception.
  if (!AO__IsObject(thisValue)) throw new TypeError();

  // 2. If SameValue(thisValue, home) is true, then
  //   a. NOTE: Throwing here emulates assignment to a non-writable data property
  //      on the home object in strict mode code.
  //   b. Throw a TypeError exception.
  if (AO__SameValue(thisValue, home) === true) throw new TypeError();

  // 3. Let desc be ? thisValue.[[GetOwnProperty]](p).
  var desc = $getOwnPropertyDescriptor(thisValue, p);

  // 4. If desc is undefined, then
  if (desc === undefined) {
    // a. Perform ? CreateDataPropertyOrThrow(thisValue, p, v).
    AO__CreateDataPropertyOrThrow(thisValue, p, v);
  }
  // 5. Else,
  else {
    // a. Perform ? Set(thisValue, p, v, true).
    AO__Set(thisValue, p, v, true);
  }

  // 6. Return unused.
  return ENUM__unused;
}

module.exports = AO__SetterThatIgnoresPrototypeProperties;
