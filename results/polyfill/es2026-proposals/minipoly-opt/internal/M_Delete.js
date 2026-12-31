// O.[[Delete]](P)
// Reflect is ES2015: a host without it gets an equivalent built from ES5
// operations. Errors other than TypeError (e.g., from a Proxy trap) propagate.
var $R = typeof Reflect === "object" && Reflect !== null ? Reflect : {};
var $TypeError = TypeError;
var $deleteProperty = $R.deleteProperty || function (O, P) { try { return delete O[P]; } catch (e) { if (!(e instanceof $TypeError)) throw e; return false; } };

function IN__M_Delete(O, P) {
  return $deleteProperty(O, P);
}

module.exports = IN__M_Delete;
