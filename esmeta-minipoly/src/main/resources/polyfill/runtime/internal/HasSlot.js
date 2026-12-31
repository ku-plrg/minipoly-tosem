// Whether `O` has the internal slot `name`. The slots are kept by object, so
// an object inheriting from one (e.g., `Object.create(new Map())`) does not
// have them.
var store = require("./Slots");

function IN__HasSlot(O, name) {
  var slots = store.get(O);
  return slots !== undefined && name in slots;
}

module.exports = IN__HasSlot;
