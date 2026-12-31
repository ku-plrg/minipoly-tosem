// LengthOfArrayLike(obj): ToLength(? Get(obj, "length")).
//
// The Get is always performed, so getters and Proxy traps run as specified.
// ToLength is skipped only when it would return its argument unchanged: an
// integral Number from 0 to 2^53 - 1, which is what the length of an Array (or
// of most array-likes) is. Adding 0 turns -0 into +0, as ToLength does.
// Anything else (a String, a negative or fractional Number, NaN, a length too
// large) takes ToLength as written. obj is an Object, so obj.length is
// Get(obj, "length"), made here and not through the shared Get, so that this
// one site sees only the objects whose length is read.
var AO__ToLength = require("../abstract/ToLength");
var MAX_LENGTH = 9007199254740991;
var $floor = Math.floor;

module.exports = function (obj) {
  var len = obj.length;
  if (typeof len === "number" && len >= 0 && len <= MAX_LENGTH && $floor(len) === len)
    return len + 0;
  return AO__ToLength(len);
};
