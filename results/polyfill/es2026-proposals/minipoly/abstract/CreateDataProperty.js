"use strict";

var IN__M_DefineOwnProperty = require("../internal/M_DefineOwnProperty");

module.exports = function _self(O, P, V) {
  var newDesc = {"Value": V, "Writable": true, "Enumerable": true, "Configurable": true};
  return IN__M_DefineOwnProperty(O, P, newDesc);
}
