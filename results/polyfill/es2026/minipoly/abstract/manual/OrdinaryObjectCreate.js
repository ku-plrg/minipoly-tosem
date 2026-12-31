var IN__SlotInit = require("../../internal/SlotInit");
var $ObjectCreate = Object.create;

// [[Prototype]] and [[Extensible]] are kept by the engine, so only the
// additional internal slots are created. An object without any gets no slot
// record at all: it has no slots either way, and a record would cost a slot
// store entry for every such object (e.g., every iterator result).
function AO__OrdinaryObjectCreate(proto) {
  var additionalInternalSlotsList =
    arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : [];
  var O = $ObjectCreate(proto);
  if (additionalInternalSlotsList.length > 0)
    IN__SlotInit(O, additionalInternalSlotsList);
  return O;
}

module.exports = AO__OrdinaryObjectCreate;
