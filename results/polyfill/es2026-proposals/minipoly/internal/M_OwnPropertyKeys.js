// O.[[OwnPropertyKeys]]()
// Reflect is ES2015: a host without it gets an equivalent built from ES5
// operations. Errors other than TypeError (e.g., from a Proxy trap) propagate.
var $R = typeof Reflect === "object" && Reflect !== null ? Reflect : {};
var $ownKeys = $R.ownKeys || (function (gopn, gops) { return function (O) { var k = gopn(O); return gops ? k.concat(gops(O)) : k; }; })(Object.getOwnPropertyNames, Object.getOwnPropertySymbols);

function IN__M_OwnPropertyKeys(O) {
  return $ownKeys(O);
}

module.exports = IN__M_OwnPropertyKeys;
