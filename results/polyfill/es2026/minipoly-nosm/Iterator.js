"use strict";

var AO__Call = require("./abstract/Call");
var AO__CreateArrayFromList = require("./abstract/CreateArrayFromList");
var AO__GetIteratorDirect = require("./abstract/GetIteratorDirect");
var AO__GetIteratorFlattenable = require("./abstract/GetIteratorFlattenable");
var AO__IsCallable = require("./abstract/manual/IsCallable");
var AO__IsObject = require("./abstract/manual/IsObject");
var AO__IteratorClose = require("./abstract/IteratorClose");
var AO__IteratorStepValue = require("./abstract/IteratorStepValue");
var AO__OrdinaryCreateFromConstructor = require("./abstract/manual/OrdinaryCreateFromConstructor");
var AO__OrdinaryHasInstance = require("./abstract/OrdinaryHasInstance");
var AO__OrdinaryObjectCreate = require("./abstract/manual/OrdinaryObjectCreate");
var AO__SetterThatIgnoresPrototypeProperties = require("./abstract/SetterThatIgnoresPrototypeProperties");
var AO__ToBoolean = require("./abstract/manual/ToBoolean");
var ENUM__done = require("./internal/Enum")("done");
var ENUM__iterate_string_primitives = require("./internal/Enum")("iterate-string-primitives");
var ENUM__normal = require("./internal/Enum")("normal");
var ENUM__throw = require("./internal/Enum")("throw");
var IN__Append = require("./internal/Append");
var IN__Global = require("./internal/Global");
var IN__IteratorPrototype = require("./internal/IteratorPrototype");
var IN__ReturnCompletion = require("./internal/ReturnCompletion");
var IN__SlotsOf = require("./internal/SlotsOf");
var IN__WrapForValidIteratorPrototype = require("./internal/WrapForValidIteratorPrototype");
var SYMBOL__toStringTag = require("./internal/WellKnownSymbol")("toStringTag");

var Iterator = (() => {var _self = function Iterator() {
  if (((new.target === undefined || new.target === _self)))
  {
    throw new TypeError;
  }

  return AO__OrdinaryCreateFromConstructor(new.target, "%Iterator.prototype%");
}
; return _self;})();

Object.defineProperty(IN__Global, "Iterator", {
  value: Iterator,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator, "name", {
  value: "Iterator",
  writable: false,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator, "prototype", {
  value: IN__IteratorPrototype,
  writable: false,
  enumerable: false,
  configurable: false,
});

Object.defineProperty(Iterator.prototype, "constructor", {
  value: Iterator,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator, "from", {
  value: ({ from(O) {
  var iteratorRecord = AO__GetIteratorFlattenable(O, ENUM__iterate_string_primitives);
  var hasInstance = AO__OrdinaryHasInstance(Iterator, iteratorRecord["Iterator"]);
  if ((hasInstance === true))
  {
    return iteratorRecord["Iterator"];
  }

  var wrapper = AO__OrdinaryObjectCreate(IN__WrapForValidIteratorPrototype, ["Iterated"]);
  IN__SlotsOf(wrapper)["Iterated"] = iteratorRecord;
  return wrapper;
}
 }).from,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "every", {
  value: ({ every(predicate) {
  var O = this;
  if (!(AO__IsObject(O)))
  {
    throw new TypeError;
  }

  var iterated = {"Iterator": O, "NextMethod": undefined, "Done": false};
  if ((AO__IsCallable(predicate) === false))
  {
    var error = new TypeError();
    var error_flag = ENUM__throw;
    var _x0 = AO__IteratorClose(iterated, error_flag, error);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }

  iterated = AO__GetIteratorDirect(O);
  var counter = 0;
  while (true)
  {
    var value = AO__IteratorStepValue(iterated);
    if ((value === ENUM__done))
    {
      return true;
    }

    try
    {
      var result = AO__Call(predicate, undefined, [value, counter]);
      var result_flag = ENUM__normal;
    }
    catch(_result_err)
    {
      result = _result_err;
      var result_flag = ENUM__throw;
    }

    if ((result_flag !== ENUM__normal))
    {
      var _x1 = AO__IteratorClose(iterated, result_flag, result);
      return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
    }

    result = result;
    if ((AO__ToBoolean(result) === false))
    {
      var _x2 = AO__IteratorClose(iterated, ENUM__normal, false);
      return (_x2 instanceof IN__ReturnCompletion) ? _x2.value : _x2;
    }

    counter = (counter + 1);
  }

}
 }).every,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "find", {
  value: ({ find(predicate) {
  var O = this;
  if (!(AO__IsObject(O)))
  {
    throw new TypeError;
  }

  var iterated = {"Iterator": O, "NextMethod": undefined, "Done": false};
  if ((AO__IsCallable(predicate) === false))
  {
    var error = new TypeError();
    var error_flag = ENUM__throw;
    var _x0 = AO__IteratorClose(iterated, error_flag, error);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }

  iterated = AO__GetIteratorDirect(O);
  var counter = 0;
  while (true)
  {
    var value = AO__IteratorStepValue(iterated);
    if ((value === ENUM__done))
    {
      return undefined;
    }

    try
    {
      var result = AO__Call(predicate, undefined, [value, counter]);
      var result_flag = ENUM__normal;
    }
    catch(_result_err)
    {
      result = _result_err;
      var result_flag = ENUM__throw;
    }

    if ((result_flag !== ENUM__normal))
    {
      var _x1 = AO__IteratorClose(iterated, result_flag, result);
      return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
    }

    result = result;
    if ((AO__ToBoolean(result) === true))
    {
      var _x2 = AO__IteratorClose(iterated, ENUM__normal, value);
      return (_x2 instanceof IN__ReturnCompletion) ? _x2.value : _x2;
    }

    counter = (counter + 1);
  }

}
 }).find,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "forEach", {
  value: ({ forEach(procedure) {
  var O = this;
  if (!(AO__IsObject(O)))
  {
    throw new TypeError;
  }

  var iterated = {"Iterator": O, "NextMethod": undefined, "Done": false};
  if ((AO__IsCallable(procedure) === false))
  {
    var error = new TypeError();
    var error_flag = ENUM__throw;
    var _x0 = AO__IteratorClose(iterated, error_flag, error);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }

  iterated = AO__GetIteratorDirect(O);
  var counter = 0;
  while (true)
  {
    var value = AO__IteratorStepValue(iterated);
    if ((value === ENUM__done))
    {
      return undefined;
    }

    try
    {
      var result = AO__Call(procedure, undefined, [value, counter]);
      var result_flag = ENUM__normal;
    }
    catch(_result_err)
    {
      result = _result_err;
      var result_flag = ENUM__throw;
    }

    if ((result_flag !== ENUM__normal))
    {
      var _x1 = AO__IteratorClose(iterated, result_flag, result);
      return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
    }

    result = result;
    counter = (counter + 1);
  }

}
 }).forEach,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "reduce", {
  value: ({ reduce(reducer) {
  var initialValueIsPresent = arguments.length > 1;
  var initialValue = arguments.length > 1 ? arguments[1] : undefined;
  var O = this;
  if (!(AO__IsObject(O)))
  {
    throw new TypeError;
  }

  var iterated = {"Iterator": O, "NextMethod": undefined, "Done": false};
  if ((AO__IsCallable(reducer) === false))
  {
    var error = new TypeError();
    var error_flag = ENUM__throw;
    var _x0 = AO__IteratorClose(iterated, error_flag, error);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }

  iterated = AO__GetIteratorDirect(O);
  if (!(initialValueIsPresent))
  {
    var accumulator = AO__IteratorStepValue(iterated);
    if ((accumulator === ENUM__done))
    {
      throw new TypeError;
    }

    var counter = 1;
  }
  else
  {
    var accumulator = initialValue;
    var counter = 0;
  }

  while (true)
  {
    var value = AO__IteratorStepValue(iterated);
    if ((value === ENUM__done))
    {
      return accumulator;
    }

    try
    {
      var result = AO__Call(reducer, undefined, [accumulator, value, counter]);
      var result_flag = ENUM__normal;
    }
    catch(_result_err)
    {
      result = _result_err;
      var result_flag = ENUM__throw;
    }

    if ((result_flag !== ENUM__normal))
    {
      var _x1 = AO__IteratorClose(iterated, result_flag, result);
      return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
    }

    result = result;
    accumulator = result;
    counter = (counter + 1);
  }

}
 }).reduce,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "some", {
  value: ({ some(predicate) {
  var O = this;
  if (!(AO__IsObject(O)))
  {
    throw new TypeError;
  }

  var iterated = {"Iterator": O, "NextMethod": undefined, "Done": false};
  if ((AO__IsCallable(predicate) === false))
  {
    var error = new TypeError();
    var error_flag = ENUM__throw;
    var _x0 = AO__IteratorClose(iterated, error_flag, error);
    return (_x0 instanceof IN__ReturnCompletion) ? _x0.value : _x0;
  }

  iterated = AO__GetIteratorDirect(O);
  var counter = 0;
  while (true)
  {
    var value = AO__IteratorStepValue(iterated);
    if ((value === ENUM__done))
    {
      return false;
    }

    try
    {
      var result = AO__Call(predicate, undefined, [value, counter]);
      var result_flag = ENUM__normal;
    }
    catch(_result_err)
    {
      result = _result_err;
      var result_flag = ENUM__throw;
    }

    if ((result_flag !== ENUM__normal))
    {
      var _x1 = AO__IteratorClose(iterated, result_flag, result);
      return (_x1 instanceof IN__ReturnCompletion) ? _x1.value : _x1;
    }

    result = result;
    if ((AO__ToBoolean(result) === true))
    {
      var _x2 = AO__IteratorClose(iterated, ENUM__normal, true);
      return (_x2 instanceof IN__ReturnCompletion) ? _x2.value : _x2;
    }

    counter = (counter + 1);
  }

}
 }).some,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, "toArray", {
  value: ({ toArray() {
  var O = this;
  if (!(AO__IsObject(O)))
  {
    throw new TypeError;
  }

  var iterated = AO__GetIteratorDirect(O);
  var items = [];
  while (true)
  {
    var value = AO__IteratorStepValue(iterated);
    if ((value === ENUM__done))
    {
      return AO__CreateArrayFromList(items);
    }

    IN__Append(items, value)
  }

}
 }).toArray,
  writable: true,
  enumerable: false,
  configurable: true,
});

Object.defineProperty(Iterator.prototype, Symbol.iterator, {
  value: ({ [Symbol.iterator]() {
  return this;
}
 })[Symbol.iterator],
  writable: true,
  enumerable: false,
  configurable: true,
});

(function () {
  var tmpGetter = function () {
  return Iterator;
}
;
  Object.defineProperty(tmpGetter, "name", {
    value: "get constructor",
    writable: false,
    enumerable: false,
    configurable: true,
  });
  Object.defineProperty(Iterator.prototype, "constructor", {
    get: tmpGetter,
    enumerable: false,
    configurable: true,
  });
})();

(function () {
  var tmpGetter = function () {
  return "Iterator";
}
;
  Object.defineProperty(tmpGetter, "name", {
    value: "get [Symbol.toStringTag]",
    writable: false,
    enumerable: false,
    configurable: true,
  });
  Object.defineProperty(Iterator.prototype, Symbol.toStringTag, {
    get: tmpGetter,
    enumerable: false,
    configurable: true,
  });
})();

(function () {
  var tmpSetter = function (v) {
  AO__SetterThatIgnoresPrototypeProperties(this, Iterator.prototype, "constructor", v);
  return undefined;
}
;
  Object.defineProperty(tmpSetter, "name", {
    value: "set constructor",
    writable: false,
    enumerable: false,
    configurable: true,
  });
  Object.defineProperty(Iterator.prototype, "constructor", {
    set: tmpSetter,
    enumerable: false,
    configurable: true,
  });
})();

(function () {
  var tmpSetter = function (v) {
  AO__SetterThatIgnoresPrototypeProperties(this, Iterator.prototype, SYMBOL__toStringTag, v);
  return undefined;
}
;
  Object.defineProperty(tmpSetter, "name", {
    value: "set [Symbol.toStringTag]",
    writable: false,
    enumerable: false,
    configurable: true,
  });
  Object.defineProperty(Iterator.prototype, Symbol.toStringTag, {
    set: tmpSetter,
    enumerable: false,
    configurable: true,
  });
})();
