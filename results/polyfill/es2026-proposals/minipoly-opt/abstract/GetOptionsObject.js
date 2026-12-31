"use strict";

var AO__IsObject = require("./manual/IsObject");
var AO__OrdinaryObjectCreate = require("./manual/OrdinaryObjectCreate");

module.exports = function _self(options) {
  if ((options === undefined))
  {
    return AO__OrdinaryObjectCreate(null);
  }

  if ((AO__IsObject(options)))
  {
    return options;
  }

  throw new TypeError;
}
