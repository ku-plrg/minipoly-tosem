"use strict";

var AO__HostEnqueuePromiseJob = require("./manual/HostEnqueuePromiseJob");
var AO__NewPromiseReactionJob = require("./NewPromiseReactionJob");
var ENUM__unused = require("../internal/Enum")("unused");

module.exports = function _self(reactions, argument) {
  for (var _x0 = 0; _x0 < reactions.length; _x0++)
  {
    var reaction = reactions[_x0];
    var job = AO__NewPromiseReactionJob(reaction, argument);
    AO__HostEnqueuePromiseJob(job["Job"], job["Realm"]);
  }

  return ENUM__unused;
}
