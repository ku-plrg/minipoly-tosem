// OrdinaryObjectCreate(proto), then CreateDataPropertyOrThrow(obj, "value",
// value) and CreateDataPropertyOrThrow(obj, "done", done).
//
// For %Object.prototype%, an object literal creates the same object: its
// prototype is %Object.prototype%, and it has the data properties "value" and
// "done", in that order, each writable, enumerable and configurable. A literal
// defines its properties rather than assigning them, so, as with
// CreateDataPropertyOrThrow, no setter on %Object.prototype% is called. Any
// other prototype takes the steps as written.
var $ObjectPrototype = Object.prototype;
var AO__OrdinaryObjectCreate = require("../abstract/manual/OrdinaryObjectCreate");
var AO__CreateDataProperty = require("../abstract/manual/CreateDataProperty");

module.exports = function (proto, value, done) {
  if (proto === $ObjectPrototype) return { value: value, done: done };
  var obj = AO__OrdinaryObjectCreate(proto);
  AO__CreateDataProperty(obj, "value", value);
  AO__CreateDataProperty(obj, "done", done);
  return obj;
};
