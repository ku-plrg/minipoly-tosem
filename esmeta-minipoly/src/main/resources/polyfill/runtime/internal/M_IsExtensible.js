// O.[[IsExtensible]]()
// Reflect is ES2015: a host without it gets an equivalent built from ES5
// operations. Errors other than TypeError (e.g., from a Proxy trap) propagate.
var $R = typeof Reflect === "object" && Reflect !== null ? Reflect : {};
var $isExtensible = $R.isExtensible || Object.isExtensible;

function IN__M_IsExtensible(O) {
  return $isExtensible(O);
}

module.exports = IN__M_IsExtensible;
