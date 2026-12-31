// Set the internal slot `name` of `O`, which `O` has, to `value`.
//
// The specification writes a slot only of an object that has it, so only the
// record itself is checked, as in SlotGet.
var store = require("./Slots");

function IN__SlotSet(O, name, value) {
  var slots = store.get(O);
  if (slots === undefined)
    throw new TypeError("Object has no internal slot [[" + name + "]]");
  slots[name] = value;
}

module.exports = IN__SlotSet;
