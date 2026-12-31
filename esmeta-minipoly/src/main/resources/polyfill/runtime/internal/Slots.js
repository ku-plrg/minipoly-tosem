// The internal slots of the objects the polyfill creates, kept out of the
// objects so that user code can neither see nor forge them, as core-js does
// (internals/internal-state). Each object maps to a record of its slots.
//
// The store is a native WeakMap, whose methods are copied onto it so that
// patching WeakMap.prototype does not reach it. Without one (e.g., when the
// polyfill itself provides WeakMap), the record is kept in a non-enumerable
// property under a hidden key instead.
var $WeakMap = typeof WeakMap === "function" ? WeakMap : undefined;
var isNative = function (f) {
  return /native code/.test(Function.prototype.toString.call(f));
};

var store;
if ($WeakMap && isNative($WeakMap)) {
  store = new $WeakMap();
  store.get = store.get;
  store.has = store.has;
  store.set = store.set;
} else {
  var hasOwn = Object.prototype.hasOwnProperty;
  var $defineProperty = Object.defineProperty;
  var KEY = typeof Symbol === "function"
    ? Symbol("slots")
    : "__slots_" + Math.random().toString(36).slice(2);
  var isObject = function (O) {
    return (typeof O === "object" && O !== null) || typeof O === "function";
  };
  store = {
    get: function (O) {
      return isObject(O) && hasOwn.call(O, KEY) ? O[KEY] : undefined;
    },
    has: function (O) {
      return isObject(O) && hasOwn.call(O, KEY);
    },
    set: function (O, slots) {
      $defineProperty(O, KEY, { value: slots });
    },
  };
}

// The last object looked up, and its record. Generated code reads and writes
// several slots of one object in a row (a brand check, then its slots), so
// most lookups are for the object before. A record is never replaced or
// removed once created, so the cached one stays valid. Only a found record is
// cached, so a lookup for an object without slots does not evict it. The one
// cached object is kept alive until another object with slots is looked up.
var lastObject;
var lastSlots;
var lookup = store.get;
var insert = store.set;
var raw = store;

module.exports = {
  get: function (O) {
    if (O === lastObject && lastSlots !== undefined) return lastSlots;
    var slots = lookup.call(raw, O);
    if (slots !== undefined) {
      lastObject = O;
      lastSlots = slots;
    }
    return slots;
  },
  has: function (O) {
    return this.get(O) !== undefined;
  },
  set: function (O, slots) {
    insert.call(raw, O, slots);
    lastObject = O;
    lastSlots = slots;
  },
};
