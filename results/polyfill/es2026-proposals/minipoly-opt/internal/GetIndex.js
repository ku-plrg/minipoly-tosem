// Get(obj, ! ToString(n)) for a Number n.
//
// A property access converts a Number key with ToPropertyKey, which is
// ToString, so obj[n] reads the same property as the specification, through
// the same getters and Proxy traps (a trap receives the key as a String). The
// engine looks a Number key up directly, instead of first making the String
// and recognizing it as an index. The access is made here, and not through the
// shared Get, so that this one site sees only the objects read by index.
module.exports = function (obj, n) {
  return obj[n];
};
