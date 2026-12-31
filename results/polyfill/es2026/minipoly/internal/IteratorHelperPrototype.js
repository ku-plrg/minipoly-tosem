"use strict";
// https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-%iteratorhelperprototype%-object
//
// The %IteratorHelperPrototype% object:
//   has properties that are inherited by all Iterator Helper objects.
//   is an ordinary object.
//   has a [[Prototype]] internal slot whose value is %Iterator.prototype%.
//
// It has no name in the language, so the translator writes the intrinsic as
// IN__IteratorHelperPrototype and generated code reaches it through this module
// (Translator.scala, IntrinsicExpression; Packager.scala, Entry.target). next
// and return are generated from the specification (IteratorHelperPrototype.next.js
// and IteratorHelperPrototype.return.js) and install themselves onto this
// object; they are required last, after module.exports is set, because they
// require this module back.
//
// %Iterator.prototype% is the one shared object in ./IteratorPrototype (the
// host's when it has one), not whatever the global Iterator is at load time.
var IteratorPrototype = require("./IteratorPrototype");

var IteratorHelperPrototype = Object.create(IteratorPrototype);

// %IteratorHelperPrototype% [ %Symbol.toStringTag% ]
// The initial value of the %Symbol.toStringTag% property is the String value
// "Iterator Helper". This property has the attributes
// { [[Writable]]: false, [[Enumerable]]: false, [[Configurable]]: true }.
Object.defineProperty(IteratorHelperPrototype, Symbol.toStringTag, {
  value: "Iterator Helper",
  writable: false,
  enumerable: false,
  configurable: true,
});

module.exports = IteratorHelperPrototype;

// %IteratorHelperPrototype%.next ( ) and %IteratorHelperPrototype%.return ( )
require("../IteratorHelperPrototype.next");
require("../IteratorHelperPrototype.return");
