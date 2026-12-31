"use strict";

var AO__AsyncBlockStart = require("./AsyncBlockStart");
var ENUM__unused = require("../internal/Enum")("unused");
var IN__Context = require("../internal/Context");

module.exports = function _self(promiseCapability, asyncFunctionBody) {
  var runningContext = IN__Context.running();
  var asyncContext = IN__Context.copy(runningContext);
  AO__AsyncBlockStart(promiseCapability, asyncFunctionBody, asyncContext);
  return ENUM__unused;
}
