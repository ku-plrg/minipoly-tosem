// The record of the internal slots of `O`, or undefined when `O` has none (or
// is not an object); with `orNone`, an empty record instead of undefined, so
// that `"X" in IN__SlotsOf(O, true)` tests whether O has the slot [[X]].
//
// For code that reads, writes or tests slots: the translator compiles each
// access to a property of the record under a constant key, so that each site
// keeps its own fixed property, instead of a shared operation (IN__SlotGet,
// IN__HasSlot) that sees every slot name and record shape. As core-js does
// with getInternalState (internals/internal-state).
var store = require("./Slots");
var NONE = Object.freeze(Object.create(null));

function IN__SlotsOf(O, orNone) {
  var slots = store.get(O);
  return slots === undefined && orNone ? NONE : slots;
}

module.exports = IN__SlotsOf;
