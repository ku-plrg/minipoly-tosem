"use strict";

var AO__SameType = require("./SameType");
var AO__StringToBigInt = require("./manual/StringToBigInt");
var AO__ToNumeric = require("./ToNumeric");
var AO__ToPrimitive = require("./ToPrimitive");
var BigInt__lessThan = require("./manual/BigIntLessThan");
var ENUM__number = require("../internal/Enum")("number");
var Number__lessThan = require("./manual/NumberLessThan");

module.exports = function _self(x, y, LeftFirst) {
  if ((LeftFirst === true))
  {
    var px = AO__ToPrimitive(x, ENUM__number);
    var py = AO__ToPrimitive(y, ENUM__number);
  }
  else
  {
    var py = AO__ToPrimitive(y, ENUM__number);
    var px = AO__ToPrimitive(x, ENUM__number);
  }

  if (((typeof px === "string") && (typeof py === "string")))
  {
    var lx = px.length;
    var ly = py.length;
    for (var i = 0; i <Math.min(lx, ly); i++)
    {
      var cx = px.charCodeAt(i);
      var cy = py.charCodeAt(i);
      if ((cx < cy))
      {
        return true;
      }

      if ((cx > cy))
      {
        return false;
      }

    }

    if ((lx < ly))
    {
      return true;
    }

    return false;
  }

  if (((typeof px === "bigint") && (typeof py === "string")))
  {
    var ny = AO__StringToBigInt(py);
    if ((ny === undefined))
    {
      return undefined;
    }

    return BigInt__lessThan(px, ny);
  }

  if (((typeof px === "string") && (typeof py === "bigint")))
  {
    var nx = AO__StringToBigInt(px);
    if ((nx === undefined))
    {
      return undefined;
    }

    return BigInt__lessThan(nx, py);
  }

  var nx = AO__ToNumeric(px);
  var ny = AO__ToNumeric(py);
  if ((AO__SameType(nx, ny) === true))
  {
    if ((typeof nx === "number"))
    {
      return Number__lessThan(nx, ny);
    }

    return BigInt__lessThan(nx, ny);
  }

  if (((nx !== nx) || (ny !== ny)))
  {
    return undefined;
  }

  if (((nx === -Infinity) || (ny === Infinity)))
  {
    return true;
  }

  if (((nx === Infinity) || (ny === -Infinity)))
  {
    return false;
  }

  if ((nx < ny))
  {
    return true;
  }

  return false;
}
