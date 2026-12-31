"use strict";

var AO__Get = require("./Get");
var AO__ValidateStringOption = require("./ValidateStringOption");

module.exports = function _self(options, propertyKey, typeMismatchHandling, allowedValues, defaultValue) {
  var value = AO__Get(options, propertyKey);
  return AO__ValidateStringOption(value, typeMismatchHandling, allowedValues, defaultValue);
}
