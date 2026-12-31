"use strict";
// https://tc39.es/ecma262/multipage/keyed-collections.html#sec-%setiteratorprototype%-object
//
// The %SetIteratorPrototype% object:
//   has properties that are inherited by all Set Iterator objects.
//   is an ordinary object.
//   has a [[Prototype]] internal slot whose value is %Iterator.prototype%.
//
// It has no name in the language, so the translator writes the intrinsic as
// IN__SetIteratorPrototype and generated code reaches it through this module
// (Translator.scala, IntrinsicExpression; Packager.scala, Entry.target). next is
// generated from the specification (SetIteratorPrototype.next.js) and installs
// itself onto this object; it is required last, after module.exports is set,
// because it requires this module back.
var IteratorPrototype = require("./IteratorPrototype");

var SetIteratorPrototype = Object.create(IteratorPrototype);

// %SetIteratorPrototype% [ %Symbol.toStringTag% ]
// The initial value of the %Symbol.toStringTag% property is the String value
// "Set Iterator". This property has the attributes
// { [[Writable]]: false, [[Enumerable]]: false, [[Configurable]]: true }.
Object.defineProperty(SetIteratorPrototype, Symbol.toStringTag, {
  value: "Set Iterator",
  writable: false,
  enumerable: false,
  configurable: true,
});

module.exports = SetIteratorPrototype;

// %SetIteratorPrototype%.next ( )
require("../SetIteratorPrototype.next");
