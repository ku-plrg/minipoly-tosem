"use strict";

var AO__AddEntriesFromIterable = require("./abstract/AddEntriesFromIterable");
var AO__Call = require("./abstract/Call");
var AO__CanonicalizeKeyedCollectionKey = require("./abstract/CanonicalizeKeyedCollectionKey");
var AO__Construct = require("./abstract/Construct");
var AO__CreateMapIterator = require("./abstract/CreateMapIterator");
var AO__Get = require("./abstract/Get");
var AO__GroupBy = require("./abstract/GroupBy");
var AO__IsCallable = require("./abstract/manual/IsCallable");
var AO__OrdinaryCreateFromConstructor = require("./abstract/manual/OrdinaryCreateFromConstructor");
var ENUM__collection = require("./internal/Enum")("collection");
var ENUM__empty = require("./internal/Enum")("empty");
var ENUM__key = require("./internal/Enum")("key");
var ENUM__key_value = require("./internal/Enum")("key+value");
var ENUM__value = require("./internal/Enum")("value");
var IN__ArrayFromList = require("./internal/ArrayFromList");
var IN__Global = require("./internal/Global");
var IN__MapDataClear = require("./internal/MapDataClear");
var IN__MapDataCreate = require("./internal/MapDataCreate");
var IN__MapDataFind = require("./internal/MapDataFind");
var IN__MapDataInsert = require("./internal/MapDataInsert");
var IN__MapDataIterate = require("./internal/MapDataIterate");
var IN__MapDataRemove = require("./internal/MapDataRemove");
var IN__MapDataSize = require("./internal/MapDataSize");
var IN__SlotsOf = require("./internal/SlotsOf");
var IN__ThrowTypeError = require("./internal/ThrowTypeError");

var Map = class Map extends Object { constructor() {
  var iterable = arguments.length > 0 ? arguments[0] : undefined;
  if ((new.target === undefined))
  {
    throw new TypeError;
  }

  var map = AO__OrdinaryCreateFromConstructor(new.target, "%Map.prototype%", ["MapData"]);
  IN__SlotsOf(map)["MapData"] = IN__MapDataCreate();
  if (((iterable === undefined || iterable === null)))
  {
    return map;
  }

  var adder = AO__Get(map, "set");
  if ((AO__IsCallable(adder) === false))
  {
    throw new TypeError;
  }

  return AO__AddEntriesFromIterable(map, iterable, adder);
}
 };

Object.setPrototypeOf(Map, Function.prototype);

Object.defineProperty(IN__Global, "Map", {
  value: Map,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Map, "name", {
  value: "Map",
  writable: false,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Map.prototype, "constructor", {
  value: Map,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Map, "groupBy", {
  value: ({ groupBy(items, callback) {
  var groups = AO__GroupBy(items, callback, ENUM__collection);
  var map = AO__Construct(Map);
  for (var _x0 = 0; _x0 < groups.length; _x0++)
  {
    var g = groups[_x0];
    var elements = IN__ArrayFromList(g["Elements"]);
    var entry = {"Key": g["Key"], "Value": elements};
    IN__MapDataInsert(IN__SlotsOf(map)["MapData"], entry);
  }

  return map;
}
 }).groupBy,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Map.prototype, "clear", {
  value: ({ clear() {
  var M = this;
  ("MapData" in IN__SlotsOf(M, true) || IN__ThrowTypeError());
  IN__MapDataClear(IN__SlotsOf(M)["MapData"]);
  return undefined;
}
 }).clear,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Map.prototype, "delete", {
  value: ({ delete(key) {
  var M = this;
  ("MapData" in IN__SlotsOf(M, true) || IN__ThrowTypeError());
  key = AO__CanonicalizeKeyedCollectionKey(key);
  var p = IN__MapDataFind(IN__SlotsOf(M)["MapData"], key);
  if (!(p === undefined))
  {
    IN__MapDataRemove(IN__SlotsOf(M)["MapData"], p);
    return true;
  }

  return false;
}
 }).delete,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Map.prototype, "entries", {
  value: ({ entries() {
  var M = this;
  return AO__CreateMapIterator(M, ENUM__key_value);
}
 }).entries,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Map.prototype, "forEach", {
  value: ({ forEach(callback) {
  var thisArg = arguments.length > 1 ? arguments[1] : undefined;
  var M = this;
  ("MapData" in IN__SlotsOf(M, true) || IN__ThrowTypeError());
  if ((AO__IsCallable(callback) === false))
  {
    throw new TypeError;
  }

  var entries = IN__SlotsOf(M)["MapData"];
  var numEntries = entries.length;
  var index = 0;
  index = IN__MapDataIterate(entries, undefined);
  while (!(index === undefined))
  {
    var e = index;
    if (!(e["Key"] === ENUM__empty))
    {
      AO__Call(callback, thisArg, [e["Value"], e["Key"], M]);
    }

    index = IN__MapDataIterate(entries, index);
  }

  return undefined;
}
 }).forEach,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Map.prototype, "get", {
  value: ({ get(key) {
  var M = this;
  ("MapData" in IN__SlotsOf(M, true) || IN__ThrowTypeError());
  key = AO__CanonicalizeKeyedCollectionKey(key);
  var p = IN__MapDataFind(IN__SlotsOf(M)["MapData"], key);
  if (!(p === undefined))
  {
    return p["Value"];
  }

  return undefined;
}
 }).get,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Map.prototype, "getOrInsert", {
  value: ({ getOrInsert(key, value) {
  var M = this;
  ("MapData" in IN__SlotsOf(M, true) || IN__ThrowTypeError());
  key = AO__CanonicalizeKeyedCollectionKey(key);
  var p = IN__MapDataFind(IN__SlotsOf(M)["MapData"], key);
  if (!(p === undefined))
  {
    return p["Value"];
  }

  var p = {"Key": key, "Value": value};
  IN__MapDataInsert(IN__SlotsOf(M)["MapData"], p);
  return value;
}
 }).getOrInsert,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Map.prototype, "getOrInsertComputed", {
  value: ({ getOrInsertComputed(key, callback) {
  var M = this;
  ("MapData" in IN__SlotsOf(M, true) || IN__ThrowTypeError());
  if ((AO__IsCallable(callback) === false))
  {
    throw new TypeError;
  }

  key = AO__CanonicalizeKeyedCollectionKey(key);
  var p = IN__MapDataFind(IN__SlotsOf(M)["MapData"], key);
  if (!(p === undefined))
  {
    return p["Value"];
  }

  var value = AO__Call(callback, undefined, [key]);
  var p = IN__MapDataFind(IN__SlotsOf(M)["MapData"], key);
  if (!(p === undefined))
  {
    p["Value"] = value;
    return value;
  }

  var p = {"Key": key, "Value": value};
  IN__MapDataInsert(IN__SlotsOf(M)["MapData"], p);
  return value;
}
 }).getOrInsertComputed,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Map.prototype, "has", {
  value: ({ has(key) {
  var M = this;
  ("MapData" in IN__SlotsOf(M, true) || IN__ThrowTypeError());
  key = AO__CanonicalizeKeyedCollectionKey(key);
  var p = IN__MapDataFind(IN__SlotsOf(M)["MapData"], key);
  if (!(p === undefined))
  {
    return true;
  }

  return false;
}
 }).has,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Map.prototype, "keys", {
  value: ({ keys() {
  var M = this;
  return AO__CreateMapIterator(M, ENUM__key);
}
 }).keys,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Map.prototype, "set", {
  value: ({ set(key, value) {
  var M = this;
  ("MapData" in IN__SlotsOf(M, true) || IN__ThrowTypeError());
  key = AO__CanonicalizeKeyedCollectionKey(key);
  var p = IN__MapDataFind(IN__SlotsOf(M)["MapData"], key);
  if (!(p === undefined))
  {
    p["Value"] = value;
    return M;
  }

  var p = {"Key": key, "Value": value};
  IN__MapDataInsert(IN__SlotsOf(M)["MapData"], p);
  return M;
}
 }).set,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Map.prototype, "values", {
  value: ({ values() {
  var M = this;
  return AO__CreateMapIterator(M, ENUM__value);
}
 }).values,
  writable: true,
  enumerable: false,
  configurable: true,
});

(function () {
  var tmpGetter = function () {
  var M = this;
  ("MapData" in IN__SlotsOf(M, true) || IN__ThrowTypeError());
  var count = IN__MapDataSize(IN__SlotsOf(M)["MapData"]);
  return count;
}
;
  Object.defineProperty(tmpGetter, "name", {
    value: "get size",
    writable: false,
    enumerable: false,
    configurable: true,
  });
  Object.defineProperty(Map.prototype, "size", {
    get: tmpGetter,
    enumerable: false,
    configurable: true,
  });
})();

(function () {
  var tmpGetter = function () {
  return this;
}
;
  Object.defineProperty(tmpGetter, "name", {
    value: "get [Symbol.species]",
    writable: false,
    enumerable: false,
    configurable: true,
  });
  Object.defineProperty(Map, Symbol.species, {
    get: tmpGetter,
    enumerable: false,
    configurable: true,
  });
})();

Object.defineProperty(Map.prototype, Symbol.iterator, {
  value: Map.prototype.entries,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Map.prototype, Symbol.toStringTag, {
  value: "Map",
  writable: false,
  enumerable: false,
  configurable: true,
});
