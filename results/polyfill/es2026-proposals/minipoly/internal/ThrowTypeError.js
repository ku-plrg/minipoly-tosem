// Throw a TypeError, where only an expression may stand (e.g., the check of
// RequireInternalSlot, compiled inline by the translator).
function IN__ThrowTypeError() {
  throw new TypeError();
}

module.exports = IN__ThrowTypeError;
