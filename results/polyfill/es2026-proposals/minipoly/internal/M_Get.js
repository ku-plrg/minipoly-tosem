// O.[[Get]](P, Receiver)
// Reflect is ES2015: a host without it gets an equivalent built from ES5
// operations. Errors other than TypeError (e.g., from a Proxy trap) propagate.
var $R = typeof Reflect === "object" && Reflect !== null ? Reflect : {};
var $get = $R.get || (function () {
  var gopd = Object.getOwnPropertyDescriptor, gpo = Object.getPrototypeOf;
  var call = Function.prototype.call;
  function get(O, P, Receiver) {
    var d = gopd(O, P);
    if (d === undefined) { var p = gpo(O); return p === null ? undefined : get(p, P, Receiver); }
    if ("value" in d || "writable" in d) return d.value;
    return d.get === undefined ? undefined : call.call(d.get, Receiver);
  }
  return get;
})();

// When the receiver is the object itself, as for every Get(O, P), a property
// access performs the same O.[[Get]](P, O) (a Proxy trap receives the same
// arguments), and the engine optimizes it, unlike a call of Reflect.get.
function IN__M_Get(O, P, Receiver) {
  if (Receiver === O) return O[P];
  return $get(O, P, Receiver);
}

module.exports = IN__M_Get;
