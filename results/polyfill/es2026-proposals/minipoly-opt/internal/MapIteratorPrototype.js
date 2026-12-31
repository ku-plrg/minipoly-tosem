"use strict";
// https://tc39.es/ecma262/multipage/keyed-collections.html#sec-%mapiteratorprototype%-object
//
// The %MapIteratorPrototype% object:
//   has properties that are inherited by all Map Iterator objects.
//   is an ordinary object.
//   has a [[Prototype]] internal slot whose value is %Iterator.prototype%.
//
// It has no name in the language, so the translator writes the intrinsic as
// IN__MapIteratorPrototype and generated code reaches it through this module
// (Translator.scala, IntrinsicExpression; Packager.scala, Entry.target). next is
// generated from the specification (MapIteratorPrototype.next.js) and installs
// itself onto this object; it is required last, after module.exports is set,
// because it requires this module back.
var IteratorPrototype = require("./IteratorPrototype");

var MapIteratorPrototype = Object.create(IteratorPrototype);

// %MapIteratorPrototype% [ %Symbol.toStringTag% ]
// The initial value of the %Symbol.toStringTag% property is the String value
// "Map Iterator". This property has the attributes
// { [[Writable]]: false, [[Enumerable]]: false, [[Configurable]]: true }.
Object.defineProperty(MapIteratorPrototype, Symbol.toStringTag, {
  value: "Map Iterator",
  writable: false,
  enumerable: false,
  configurable: true,
});

module.exports = MapIteratorPrototype;

// %MapIteratorPrototype%.next ( )
require("../MapIteratorPrototype.next");
