"use strict";

var ENUM__empty = require("../internal/Enum")("empty");

module.exports = function _self(callback) {
  return {"Callback": callback, "HostDefined": ENUM__empty};
}
