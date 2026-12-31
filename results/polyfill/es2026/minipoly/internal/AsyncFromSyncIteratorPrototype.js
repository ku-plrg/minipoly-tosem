"use strict";
// https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-%asyncfromsynciteratorprototype%-object
//
// The %AsyncFromSyncIteratorPrototype% object:
//   has properties that are inherited by all Async-from-Sync Iterator Objects.
//   is an ordinary object.
//   has a [[Prototype]] internal slot whose value is %AsyncIteratorPrototype%.
//   is never directly accessible to ECMAScript code.
//
// It has no name in the language, so the translator writes the intrinsic as
// IN__AsyncFromSyncIteratorPrototype and generated code reaches it through this
// module (Translator.scala, IntrinsicExpression; Packager.scala, Entry.target).
// next, return and throw are generated from the specification
// (AsyncFromSyncIteratorPrototype.*.js) and install themselves onto this
// object; they are required last, after module.exports is set, because they
// require this module back.
//
// The [[Prototype]] is not %AsyncIteratorPrototype% here: this runtime has no
// such object. ECMAScript code never holds an Async-from-Sync Iterator, and the
// properties the specification reads from one (next, return, throw) are all
// found on this object itself, so its own prototype cannot be observed.
var AsyncFromSyncIteratorPrototype = Object.create(null);

module.exports = AsyncFromSyncIteratorPrototype;

// %AsyncFromSyncIteratorPrototype%.next ( [ value ] )
require("../AsyncFromSyncIteratorPrototype.next");
// %AsyncFromSyncIteratorPrototype%.return ( [ value ] )
require("../AsyncFromSyncIteratorPrototype.return");
// %AsyncFromSyncIteratorPrototype%.throw ( [ value ] )
require("../AsyncFromSyncIteratorPrototype.throw");
