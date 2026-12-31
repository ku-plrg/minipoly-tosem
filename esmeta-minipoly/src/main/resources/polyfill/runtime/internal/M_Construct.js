// F.[[Construct]](argumentsList, newTarget)
// Reflect is ES2015: a host without it gets an equivalent built from ES5
// operations. Errors other than TypeError (e.g., from a Proxy trap) propagate.
var $R = typeof Reflect === "object" && Reflect !== null ? Reflect : {};
var $construct = $R.construct || (function () {
  var apply = Function.prototype.apply, bind = Function.prototype.bind, create = Object.create;
  return function (F, A, NT) {
    if (NT === undefined || NT === F) return new (apply.call(bind, F, [null].concat(A)))();
    var proto = NT.prototype;
    var obj = create(proto !== null && (typeof proto === "object" || typeof proto === "function") ? proto : Object.prototype);
    var r = apply.call(F, obj, A);
    return r !== null && (typeof r === "object" || typeof r === "function") ? r : obj;
  };
})();

function IN__M_Construct(F, argumentsList, newTarget) {
  return $construct(F, argumentsList, newTarget);
}

module.exports = IN__M_Construct;
