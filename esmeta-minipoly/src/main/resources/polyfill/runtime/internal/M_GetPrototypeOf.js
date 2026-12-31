// O.[[GetPrototypeOf]]()
// Reflect is ES2015: a host without it gets an equivalent built from ES5
// operations. Errors other than TypeError (e.g., from a Proxy trap) propagate.
var $R = typeof Reflect === "object" && Reflect !== null ? Reflect : {};
var $getPrototypeOf = $R.getPrototypeOf || Object.getPrototypeOf;

function IN__M_GetPrototypeOf(O) {
  return $getPrototypeOf(O);
}

module.exports = IN__M_GetPrototypeOf;
