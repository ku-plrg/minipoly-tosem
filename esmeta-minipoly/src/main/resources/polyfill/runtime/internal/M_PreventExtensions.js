// O.[[PreventExtensions]]()
// Reflect is ES2015: a host without it gets an equivalent built from ES5
// operations. Errors other than TypeError (e.g., from a Proxy trap) propagate.
var $R = typeof Reflect === "object" && Reflect !== null ? Reflect : {};
var $TypeError = TypeError;
var $preventExtensions = $R.preventExtensions || (function (pe) { return function (O) { try { pe(O); return true; } catch (e) { if (!(e instanceof $TypeError)) throw e; return false; } }; })(Object.preventExtensions);

function IN__M_PreventExtensions(O) {
  return $preventExtensions(O);
}

module.exports = IN__M_PreventExtensions;
