// O.[[Set]](P, V, Receiver)
// Reflect is ES2015: a host without it gets an equivalent built from ES5
// operations. Errors other than TypeError (e.g., from a Proxy trap) propagate.
var $R = typeof Reflect === "object" && Reflect !== null ? Reflect : {};
var $TypeError = TypeError;
var $set = $R.set || (function () {
  var gopd = Object.getOwnPropertyDescriptor, gpo = Object.getPrototypeOf;
  var dp = Object.defineProperty, isExt = Object.isExtensible;
  var call = Function.prototype.call;
  function set(O, P, V, Receiver) {
    var d = gopd(O, P);
    if (d === undefined) {
      var p = gpo(O);
      if (p !== null) return set(p, P, V, Receiver);
      d = { value: undefined, writable: true, enumerable: true, configurable: true };
    }
    if ("value" in d || "writable" in d) {
      if (!d.writable) return false;
      if (Receiver === null || (typeof Receiver !== "object" && typeof Receiver !== "function")) return false;
      var e = gopd(Receiver, P);
      try {
        if (e !== undefined) {
          if (!("value" in e || "writable" in e) || !e.writable) return false;
          dp(Receiver, P, { value: V });
        } else {
          if (!isExt(Receiver)) return false;
          dp(Receiver, P, { value: V, writable: true, enumerable: true, configurable: true });
        }
      } catch (err) { if (!(err instanceof $TypeError)) throw err; return false; }
      return true;
    }
    if (d.set === undefined) return false;
    call.call(d.set, Receiver, V);
    return true;
  }
  return set;
})();

function IN__M_Set(O, P, V, Receiver) {
  return $set(O, P, V, Receiver);
}

module.exports = IN__M_Set;
