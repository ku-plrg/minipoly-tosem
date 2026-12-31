var IN__M_Construct = require("../../internal/M_Construct");

function AO__Construct(F) {
  var argumentsList = arguments.length > 1 ? arguments[1] : [];
  // a newTarget other than F gives the new object NewTarget.prototype, which
  // only [[Construct]] itself can do
  if (arguments.length > 2 && arguments[2] !== F)
    return IN__M_Construct(F, argumentsList, arguments[2]);
  var bound = Function.prototype.bind.apply(F, [null].concat(argumentsList));
  return new bound();
}

module.exports = AO__Construct;
