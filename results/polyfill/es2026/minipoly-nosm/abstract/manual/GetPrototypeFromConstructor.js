var AO__Get = require("../Get");
var AO__IsObject = require("./IsObject");
var IN__Global = require("../../internal/Global");
// var AO__GetFunctionRealm = require("./GetFunctionRealm");

function AO__GetPrototypeFromConstructor(constructor, intrinsicDefaultProto) {
  // 1. Assert: _intrinsicDefaultProto_ is this specification's name of an intrinsic object. The corresponding object must be an intrinsic that is intended to be used as the [[Prototype]] value of an object.
  // 1. Let _proto_ be ? Get(_constructor_, *"prototype"*).
  var proto = AO__Get(constructor, "prototype");
  // 1. If _proto_ is not an Object, then
  if (!AO__IsObject(proto)) {
    // 1. Let _realm_ be ? GetFunctionRealm(_constructor_).
    // var realm = AO__GetFunctionRealm(constructor);
    // 1. Set _proto_ to _realm_'s intrinsic object named _intrinsicDefaultProto_.
    // proto = realm[intrinsicDefaultProto];
    // There is one realm here: the intrinsic is found from the global object
    // when its name is a path from a global, e.g. "%AggregateError.prototype%".
    var path = /^%([\w.]+)%$/.exec(intrinsicDefaultProto);
    if (path) {
      var keys = path[1].split(".");
      var intrinsic = IN__Global;
      for (var i = 0; i < keys.length && AO__IsObject(intrinsic); i++)
        intrinsic = intrinsic[keys[i]];
      if (AO__IsObject(intrinsic)) proto = intrinsic;
    }
  }
  // 1. Return _proto_.
  return proto;
}

module.exports = AO__GetPrototypeFromConstructor;
