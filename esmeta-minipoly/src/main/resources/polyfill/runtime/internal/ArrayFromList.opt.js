// CreateArrayFromList(elements), building the array natively instead of
// defining its elements one by one with Object.defineProperty (a call into the
// engine's runtime per element):
//
//   1. Let array be ! ArrayCreate(0).
//   2. Let n be 0.
//   3. For each element e of elements, do
//      a. Perform ! CreateDataPropertyOrThrow(array, ! ToString(𝔽(n)), e).
//      b. Set n to n + 1.
//   4. Return array.
//
// - A short list becomes an array literal. A literal creates an array whose
//   prototype is %Array.prototype% and defines (does not assign) its elements,
//   so setters on %Array.prototype% or %Object.prototype% are not called, as
//   with CreateDataPropertyOrThrow. The literal is a new array even when the
//   list is one, so the list is never shared with the result.
// - A longer one goes through the Array constructor with its elements as
//   arguments: with two or more, Array(...items) takes ArrayCreate(n), then
//   CreateDataPropertyOrThrow for each item (no setter, no species), natively.
//   Array is used, and not Array.of, because Array.of is a built-in a polyfill
//   may provide itself: deleted or not yet installed when this module loads.
// - A list too long to pass as arguments takes the steps as written.
//
// The built-ins are captured when this module loads, so later changes to the
// globals do not reach them.
var $Array = [].constructor;
var $ReflectApply = (typeof Reflect === "object" && Reflect !== null && Reflect.apply) || (function (apply) { return function (F, T, A) { return apply.call(F, T, A); }; })(Function.prototype.apply);
var $defineProperty = Object.defineProperty;
var MAX_ARGUMENTS = 4096;

module.exports = function (elements) {
  switch (elements.length) {
    case 0: return [];
    case 1: return [elements[0]];
    case 2: return [elements[0], elements[1]];
    case 3: return [elements[0], elements[1], elements[2]];
  }
  if (elements.length <= MAX_ARGUMENTS)
    return $ReflectApply($Array, undefined, elements);
  var array = [];
  for (var n = 0; n < elements.length; n++)
    $defineProperty(array, "" + n, {
      value: elements[n],
      writable: true,
      enumerable: true,
      configurable: true,
    });
  return array;
};
