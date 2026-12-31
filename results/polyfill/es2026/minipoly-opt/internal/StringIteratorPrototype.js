"use strict";
// https://tc39.es/ecma262/multipage/text-processing.html#sec-%stringiteratorprototype%-object
//
// The %StringIteratorPrototype% object:
//   has properties that are inherited by all String Iterator objects.
//   is an ordinary object.
//   has a [[Prototype]] internal slot whose value is %Iterator.prototype%.
//
// It has no name in the language, so the translator writes the intrinsic as
// IN__StringIteratorPrototype and generated code reaches it through this module
// (Translator.scala, IntrinsicExpression; Packager.scala, Entry.target). next is
// generated from the specification (StringIteratorPrototype.next.js) and
// installs itself onto this object; it is required last, after module.exports
// is set, because it requires this module back.
var IteratorPrototype = require("./IteratorPrototype");

var StringIteratorPrototype = Object.create(IteratorPrototype);

// %StringIteratorPrototype% [ %Symbol.toStringTag% ]
// The initial value of the %Symbol.toStringTag% property is the String value
// "String Iterator". This property has the attributes
// { [[Writable]]: false, [[Enumerable]]: false, [[Configurable]]: true }.
Object.defineProperty(StringIteratorPrototype, Symbol.toStringTag, {
  value: "String Iterator",
  writable: false,
  enumerable: false,
  configurable: true,
});

module.exports = StringIteratorPrototype;

// %StringIteratorPrototype%.next ( )
require("../StringIteratorPrototype.next");
