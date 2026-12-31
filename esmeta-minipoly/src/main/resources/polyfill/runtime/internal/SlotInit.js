// Create the internal slots `names` of `O`, each undefined.
//
// [[Prototype]] and [[Extensible]] are kept by the engine, and are never
// created here.
//
// The record inherits from an empty, frozen object without a prototype, so it
// has nothing but the slots, as with Object.create(null). Unlike an object
// without a prototype, which engines keep as a hash table, such a record gets
// a fixed layout, shared by every record created from the same slot names:
// reading `slots.GeneratorState` is then a plain property load.
var store = require("./Slots");
var $ObjectCreate = Object.create;
var RecordPrototype = Object.freeze($ObjectCreate(null));

function IN__SlotInit(O, names) {
  if (store.has(O)) throw new TypeError("Object already initialized");
  var slots = $ObjectCreate(RecordPrototype);
  for (var i = 0; i < names.length; i++) slots[names[i]] = undefined;
  store.set(O, slots);
}

module.exports = IN__SlotInit;
