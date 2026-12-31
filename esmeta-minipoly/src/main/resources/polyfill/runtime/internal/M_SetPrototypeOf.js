// O.[[SetPrototypeOf]](V)
// Reflect is ES2015: a host without it gets an equivalent built from ES5
// operations. Errors other than TypeError (e.g., from a Proxy trap) propagate.
var $R = typeof Reflect === "object" && Reflect !== null ? Reflect : {};
var $TypeError = TypeError;
var $setPrototypeOf = $R.setPrototypeOf || (function (sp) { return function (O, V) { try { sp(O, V); return true; } catch (e) { if (!(e instanceof $TypeError)) throw e; return false; } }; })(Object.setPrototypeOf);

function IN__M_SetPrototypeOf(O, V) {
  return $setPrototypeOf(O, V);
}

module.exports = IN__M_SetPrototypeOf;
