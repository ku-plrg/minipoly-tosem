"use strict";

var AO__IsObject = require("./manual/IsObject");

module.exports = function _self(x, y) {
  if (((x === undefined) && (y === undefined)))
  {
    return true;
  }

  if (((x === null) && (y === null)))
  {
    return true;
  }

  if (((typeof x === "boolean") && (typeof y === "boolean")))
  {
    return true;
  }

  if (((typeof x === "number") && (typeof y === "number")))
  {
    return true;
  }

  if (((typeof x === "bigint") && (typeof y === "bigint")))
  {
    return true;
  }

  if (((typeof x === "symbol") && (typeof y === "symbol")))
  {
    return true;
  }

  if (((typeof x === "string") && (typeof y === "string")))
  {
    return true;
  }

  if (((AO__IsObject(x)) && (AO__IsObject(y))))
  {
    return true;
  }

  return false;
}
