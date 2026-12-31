// The value of the internal slot `name` of `O`, which `O` has.
//
// The specification reads a slot only of an object it knows has it (after
// RequireInternalSlot, or on an object it created with it), so only the
// record itself is checked; HasSlot is the test for a slot.
var store = require("./Slots");

function IN__SlotGet(O, name) {
  var slots = store.get(O);
  if (slots === undefined)
    throw new TypeError("Object has no internal slot [[" + name + "]]");
  return slots[name];
}

module.exports = IN__SlotGet;
