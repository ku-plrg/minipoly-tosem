// F.[[Call]](thisArgument, argumentsList)
// A short list is passed element by element through an uncurried
// Function.prototype.call, so that the engine can inline the call and drop the
// list; a longer one goes through Reflect.apply. Both are captured when this
// module loads, so that a later change to Function.prototype or Reflect cannot
// hijack the call. Reflect is ES2015: a host without it gets an equivalent
// built from ES5 operations. Errors other than TypeError (e.g., from a Proxy
// trap) propagate.
var $R = typeof Reflect === "object" && Reflect !== null ? Reflect : {};
var $apply = $R.apply || (function (apply) { return function (F, T, A) { return apply.call(F, T, A); }; })(Function.prototype.apply);
var $call = Function.prototype.call;
var uncurriedCall = $call.bind($call);

function IN__M_Call(F, thisArgument, argumentsList) {
  switch (argumentsList.length) {
    case 0: return uncurriedCall(F, thisArgument);
    case 1: return uncurriedCall(F, thisArgument, argumentsList[0]);
    case 2: return uncurriedCall(F, thisArgument, argumentsList[0], argumentsList[1]);
    case 3: return uncurriedCall(F, thisArgument, argumentsList[0], argumentsList[1], argumentsList[2]);
  }
  return $apply(F, thisArgument, argumentsList);
}

module.exports = IN__M_Call;
