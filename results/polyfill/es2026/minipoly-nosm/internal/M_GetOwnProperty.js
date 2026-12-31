// O.[[GetOwnProperty]](P), as a Property Descriptor record (whose fields are
// the properties "Value", "Writable", "Get", "Set", "Enumerable" and
// "Configurable") or undefined
// Reflect is ES2015: a host without it gets an equivalent built from ES5
// operations. Errors other than TypeError (e.g., from a Proxy trap) propagate.
var $R = typeof Reflect === "object" && Reflect !== null ? Reflect : {};
var $getOwnPropertyDescriptor = $R.getOwnPropertyDescriptor || Object.getOwnPropertyDescriptor;
var hasOwn = Object.prototype.hasOwnProperty;

var FIELDS = [
  ["value", "Value"],
  ["writable", "Writable"],
  ["get", "Get"],
  ["set", "Set"],
  ["enumerable", "Enumerable"],
  ["configurable", "Configurable"],
];

function IN__M_GetOwnProperty(O, P) {
  var desc = $getOwnPropertyDescriptor(O, P);
  if (desc === undefined) return undefined;
  var record = {};
  for (var i = 0; i < FIELDS.length; i++)
    if (hasOwn.call(desc, FIELDS[i][0])) record[FIELDS[i][1]] = desc[FIELDS[i][0]];
  return record;
}

module.exports = IN__M_GetOwnProperty;
