"use strict";

var AO__AddEntriesFromIterable = require("./abstract/AddEntriesFromIterable");
var AO__Call = require("./abstract/Call");
var AO__CanonicalizeKeyedCollectionKey = require("./abstract/CanonicalizeKeyedCollectionKey");
var AO__Construct = require("./abstract/Construct");
var AO__CreateArrayFromList = require("./abstract/CreateArrayFromList");
var AO__CreateMapIterator = require("./abstract/CreateMapIterator");
var AO__Get = require("./abstract/Get");
var AO__GroupBy = require("./abstract/GroupBy");
var AO__IsCallable = require("./abstract/manual/IsCallable");
var AO__OrdinaryCreateFromConstructor = require("./abstract/manual/OrdinaryCreateFromConstructor");
var AO__SameValue = require("./abstract/manual/SameValue");
var ENUM__collection = require("./internal/Enum")("collection");
var ENUM__empty = require("./internal/Enum")("empty");
var ENUM__key = require("./internal/Enum")("key");
var ENUM__key_value = require("./internal/Enum")("key+value");
var ENUM__value = require("./internal/Enum")("value");
var IN__Append = require("./internal/Append");
var IN__Global = require("./internal/Global");
var IN__SlotsOf = require("./internal/SlotsOf");
var IN__ThrowTypeError = require("./internal/ThrowTypeError");

var Map = class Map extends Object { constructor() {
  var iterable = arguments.length > 0 ? arguments[0] : undefined;
  if ((new.target === undefined))
  {
    throw new TypeError;
  }

  var map = AO__OrdinaryCreateFromConstructor(new.target, "%Map.prototype%", ["MapData"]);
  IN__SlotsOf(map)["MapData"] = [];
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
    var elements = AO__CreateArrayFromList(g["Elements"]);
    var entry = {"Key": g["Key"], "Value": elements};
    IN__Append(IN__SlotsOf(map)["MapData"], entry);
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
  for (var _x0 = 0; _x0 < IN__SlotsOf(M)["MapData"].length; _x0++)
  {
    var p = IN__SlotsOf(M)["MapData"][_x0];
    p["Key"] = ENUM__empty;
    p["Value"] = ENUM__empty;
  }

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
  for (var _x0 = 0; _x0 < IN__SlotsOf(M)["MapData"].length; _x0++)
  {
    var p = IN__SlotsOf(M)["MapData"][_x0];
    if ((!(p["Key"] === ENUM__empty) && (AO__SameValue(p["Key"], key) === true)))
    {
      p["Key"] = ENUM__empty;
      p["Value"] = ENUM__empty;
      return true;
    }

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
  while ((index < numEntries))
  {
    var e = entries[index];
    index = (index + 1);
    if (!(e["Key"] === ENUM__empty))
    {
      AO__Call(callback, thisArg, [e["Value"], e["Key"], M]);
      numEntries = entries.length;
    }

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
  for (var _x0 = 0; _x0 < IN__SlotsOf(M)["MapData"].length; _x0++)
  {
    var p = IN__SlotsOf(M)["MapData"][_x0];
    if ((!(p["Key"] === ENUM__empty) && (AO__SameValue(p["Key"], key) === true)))
    {
      return p["Value"];
    }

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
  for (var _x0 = 0; _x0 < IN__SlotsOf(M)["MapData"].length; _x0++)
  {
    var p = IN__SlotsOf(M)["MapData"][_x0];
    if ((!(p["Key"] === ENUM__empty) && (AO__SameValue(p["Key"], key) === true)))
    {
      return p["Value"];
    }

  }

  var p = {"Key": key, "Value": value};
  IN__Append(IN__SlotsOf(M)["MapData"], p);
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
  for (var _x0 = 0; _x0 < IN__SlotsOf(M)["MapData"].length; _x0++)
  {
    var p = IN__SlotsOf(M)["MapData"][_x0];
    if ((!(p["Key"] === ENUM__empty) && (AO__SameValue(p["Key"], key) === true)))
    {
      return p["Value"];
    }

  }

  var value = AO__Call(callback, undefined, [key]);
  for (var _x1 = 0; _x1 < IN__SlotsOf(M)["MapData"].length; _x1++)
  {
    var p = IN__SlotsOf(M)["MapData"][_x1];
    if ((!(p["Key"] === ENUM__empty) && (AO__SameValue(p["Key"], key) === true)))
    {
      p["Value"] = value;
      return value;
    }

  }

  var p = {"Key": key, "Value": value};
  IN__Append(IN__SlotsOf(M)["MapData"], p);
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
  for (var _x0 = 0; _x0 < IN__SlotsOf(M)["MapData"].length; _x0++)
  {
    var p = IN__SlotsOf(M)["MapData"][_x0];
    if ((!(p["Key"] === ENUM__empty) && (AO__SameValue(p["Key"], key) === true)))
    {
      return true;
    }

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
  for (var _x0 = 0; _x0 < IN__SlotsOf(M)["MapData"].length; _x0++)
  {
    var p = IN__SlotsOf(M)["MapData"][_x0];
    if ((!(p["Key"] === ENUM__empty) && (AO__SameValue(p["Key"], key) === true)))
    {
      p["Value"] = value;
      return M;
    }

  }

  var p = {"Key": key, "Value": value};
  IN__Append(IN__SlotsOf(M)["MapData"], p);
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
  var count = 0;
  for (var _x0 = 0; _x0 < IN__SlotsOf(M)["MapData"].length; _x0++)
  {
    var p = IN__SlotsOf(M)["MapData"][_x0];
    if (!(p["Key"] === ENUM__empty))
    {
      count = (count + 1);
    }

  }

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
