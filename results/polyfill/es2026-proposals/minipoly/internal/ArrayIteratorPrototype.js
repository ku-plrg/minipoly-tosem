"use strict";
// https://tc39.es/ecma262/multipage/indexed-collections.html#sec-%arrayiteratorprototype%-object
//
// The %ArrayIteratorPrototype% object:
//   has properties that are inherited by all Array Iterator objects.
//   is an ordinary object.
//   has a [[Prototype]] internal slot whose value is %Iterator.prototype%.
//
// It has no name in the language, so the translator writes the intrinsic as
// IN__ArrayIteratorPrototype and generated code reaches it through this module
// (Translator.scala, IntrinsicExpression; Packager.scala, Entry.target). next is
// generated from the specification (ArrayIteratorPrototype.next.js) and
// installs itself onto this object; it is required last, after module.exports
// is set, because it requires this module back.
var IteratorPrototype = require("./IteratorPrototype");

var ArrayIteratorPrototype = Object.create(IteratorPrototype);

// %ArrayIteratorPrototype% [ %Symbol.toStringTag% ]
// The initial value of the %Symbol.toStringTag% property is the String value
// "Array Iterator". This property has the attributes
// { [[Writable]]: false, [[Enumerable]]: false, [[Configurable]]: true }.
Object.defineProperty(ArrayIteratorPrototype, Symbol.toStringTag, {
  value: "Array Iterator",
  writable: false,
  enumerable: false,
  configurable: true,
});

module.exports = ArrayIteratorPrototype;

// %ArrayIteratorPrototype%.next ( )
require("../ArrayIteratorPrototype.next");
