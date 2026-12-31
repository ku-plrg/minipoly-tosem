// O.[[DefineOwnProperty]](P, Desc), with Desc a Property Descriptor record
// (whose fields are the properties "Value", "Writable", "Get", "Set",
// "Enumerable" and "Configurable")
// Reflect is ES2015: a host without it gets an equivalent built from ES5
// operations. Errors other than TypeError (e.g., from a Proxy trap) propagate.
var $R = typeof Reflect === "object" && Reflect !== null ? Reflect : {};
var $TypeError = TypeError;
var $defineProperty = $R.defineProperty || (function (dp) { return function (O, P, D) { try { dp(O, P, D); return true; } catch (e) { if (!(e instanceof $TypeError)) throw e; return false; } }; })(Object.defineProperty);
var hasOwn = Object.prototype.hasOwnProperty;

var FIELDS = [
  ["Value", "value"],
  ["Writable", "writable"],
  ["Get", "get"],
  ["Set", "set"],
  ["Enumerable", "enumerable"],
  ["Configurable", "configurable"],
];

function IN__M_DefineOwnProperty(O, P, Desc) {
  var desc = {};
  for (var i = 0; i < FIELDS.length; i++)
    if (hasOwn.call(Desc, FIELDS[i][0])) desc[FIELDS[i][1]] = Desc[FIELDS[i][0]];
  return $defineProperty(O, P, desc);
}

module.exports = IN__M_DefineOwnProperty;
