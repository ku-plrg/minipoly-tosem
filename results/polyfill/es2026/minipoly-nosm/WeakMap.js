"use strict";

var AO__AddEntriesFromIterable = require("./abstract/AddEntriesFromIterable");
var AO__Call = require("./abstract/Call");
var AO__CanBeHeldWeakly = require("./abstract/manual/CanBeHeldWeakly");
var AO__Get = require("./abstract/Get");
var AO__IsCallable = require("./abstract/manual/IsCallable");
var AO__OrdinaryCreateFromConstructor = require("./abstract/manual/OrdinaryCreateFromConstructor");
var AO__SameValue = require("./abstract/manual/SameValue");
var ENUM__empty = require("./internal/Enum")("empty");
var IN__Append = require("./internal/Append");
var IN__Global = require("./internal/Global");
var IN__SlotsOf = require("./internal/SlotsOf");
var IN__ThrowTypeError = require("./internal/ThrowTypeError");

var WeakMap = class WeakMap extends Object { constructor() {
  var iterable = arguments.length > 0 ? arguments[0] : undefined;
  if ((new.target === undefined))
  {
    throw new TypeError;
  }

  var map = AO__OrdinaryCreateFromConstructor(new.target, "%WeakMap.prototype%", ["WeakMapData"]);
  IN__SlotsOf(map)["WeakMapData"] = [];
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

Object.setPrototypeOf(WeakMap, Function.prototype);

Object.defineProperty(IN__Global, "WeakMap", {
  value: WeakMap,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(WeakMap, "name", {
  value: "WeakMap",
  writable: false,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(WeakMap.prototype, "constructor", {
  value: WeakMap,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(WeakMap.prototype, "delete", {
  value: ({ delete(key) {
  var M = this;
  ("WeakMapData" in IN__SlotsOf(M, true) || IN__ThrowTypeError());
  if ((AO__CanBeHeldWeakly(key) === false))
  {
    return false;
  }

  for (var _x0 = 0; _x0 < IN__SlotsOf(M)["WeakMapData"].length; _x0++)
  {
    var p = IN__SlotsOf(M)["WeakMapData"][_x0];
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

Object.defineProperty(WeakMap.prototype, "get", {
  value: ({ get(key) {
  var M = this;
  ("WeakMapData" in IN__SlotsOf(M, true) || IN__ThrowTypeError());
  if ((AO__CanBeHeldWeakly(key) === false))
  {
    return undefined;
  }

  for (var _x0 = 0; _x0 < IN__SlotsOf(M)["WeakMapData"].length; _x0++)
  {
    var p = IN__SlotsOf(M)["WeakMapData"][_x0];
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

Object.defineProperty(WeakMap.prototype, "getOrInsert", {
  value: ({ getOrInsert(key, value) {
  var M = this;
  ("WeakMapData" in IN__SlotsOf(M, true) || IN__ThrowTypeError());
  if ((AO__CanBeHeldWeakly(key) === false))
  {
    throw new TypeError;
  }

  for (var _x0 = 0; _x0 < IN__SlotsOf(M)["WeakMapData"].length; _x0++)
  {
    var p = IN__SlotsOf(M)["WeakMapData"][_x0];
    if ((!(p["Key"] === ENUM__empty) && (AO__SameValue(p["Key"], key) === true)))
    {
      return p["Value"];
    }

  }

  var p = {"Key": key, "Value": value};
  IN__Append(IN__SlotsOf(M)["WeakMapData"], p);
  return value;
}
 }).getOrInsert,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(WeakMap.prototype, "getOrInsertComputed", {
  value: ({ getOrInsertComputed(key, callback) {
  var M = this;
  ("WeakMapData" in IN__SlotsOf(M, true) || IN__ThrowTypeError());
  if ((AO__CanBeHeldWeakly(key) === false))
  {
    throw new TypeError;
  }

  if ((AO__IsCallable(callback) === false))
  {
    throw new TypeError;
  }

  for (var _x0 = 0; _x0 < IN__SlotsOf(M)["WeakMapData"].length; _x0++)
  {
    var p = IN__SlotsOf(M)["WeakMapData"][_x0];
    if ((!(p["Key"] === ENUM__empty) && (AO__SameValue(p["Key"], key) === true)))
    {
      return p["Value"];
    }

  }

  var value = AO__Call(callback, undefined, [key]);
  for (var _x1 = 0; _x1 < IN__SlotsOf(M)["WeakMapData"].length; _x1++)
  {
    var p = IN__SlotsOf(M)["WeakMapData"][_x1];
    if ((!(p["Key"] === ENUM__empty) && (AO__SameValue(p["Key"], key) === true)))
    {
      p["Value"] = value;
      return value;
    }

  }

  var p = {"Key": key, "Value": value};
  IN__Append(IN__SlotsOf(M)["WeakMapData"], p);
  return value;
}
 }).getOrInsertComputed,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(WeakMap.prototype, "has", {
  value: ({ has(key) {
  var M = this;
  ("WeakMapData" in IN__SlotsOf(M, true) || IN__ThrowTypeError());
  if ((AO__CanBeHeldWeakly(key) === false))
  {
    return false;
  }

  for (var _x0 = 0; _x0 < IN__SlotsOf(M)["WeakMapData"].length; _x0++)
  {
    var p = IN__SlotsOf(M)["WeakMapData"][_x0];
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

Object.defineProperty(WeakMap.prototype, "set", {
  value: ({ set(key, value) {
  var M = this;
  ("WeakMapData" in IN__SlotsOf(M, true) || IN__ThrowTypeError());
  if ((AO__CanBeHeldWeakly(key) === false))
  {
    throw new TypeError;
  }

  for (var _x0 = 0; _x0 < IN__SlotsOf(M)["WeakMapData"].length; _x0++)
  {
    var p = IN__SlotsOf(M)["WeakMapData"][_x0];
    if ((!(p["Key"] === ENUM__empty) && (AO__SameValue(p["Key"], key) === true)))
    {
      p["Value"] = value;
      return M;
    }

  }

  var p = {"Key": key, "Value": value};
  IN__Append(IN__SlotsOf(M)["WeakMapData"], p);
  return M;
}
 }).set,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(WeakMap.prototype, Symbol.toStringTag, {
  value: "WeakMap",
  writable: false,
  enumerable: false,
  configurable: true,
});
