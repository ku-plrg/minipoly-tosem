"use strict";

var AO__StringPad = require("./manual/StringPad");
var AO__ToLength = require("./ToLength");
var AO__ToString = require("./manual/ToString");

module.exports = function _self(O, maxLength, fillString, placement) {
  var S = AO__ToString(O);
  var intMaxLength = AO__ToLength(maxLength);
  var stringLength = S.length;
  if ((intMaxLength <= stringLength))
  {
    return S;
  }

  if ((fillString === undefined))
  {
    fillString = String.fromCharCode(0x20);
  }
  else
  {
    fillString = AO__ToString(fillString);
  }

  return AO__StringPad(S, intMaxLength, fillString, placement);
}
