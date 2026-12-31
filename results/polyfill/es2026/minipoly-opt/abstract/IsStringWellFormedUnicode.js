"use strict";

var AO__CodePointAt = require("./manual/CodePointAt");

module.exports = function _self(string) {
  var len = string.length;
  var k = 0;
  while ((k < len))
  {
    var cp = AO__CodePointAt(string, k);
    if ((cp["IsUnpairedSurrogate"] === true))
    {
      return false;
    }

    k = (k + cp["CodeUnitCount"]);
  }

  return true;
}
