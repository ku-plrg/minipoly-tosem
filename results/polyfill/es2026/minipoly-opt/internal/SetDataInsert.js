var getFastKey = require("./getFastkey");

module.exports = function (setData, value) {
  var key = getFastKey(value);

  if (key === "FROZEN") {
    // Slow path for frozen objects (O(N))
    var frozenList = setData.frozen;
    for (var i = 0; i < frozenList.length; i++) {
      if (frozenList[i].value === value) return;
    }

    // The node is not in the fast index; the frozen list holds it instead
    var node = { value: value, next: null, prev: setData.tail, frozen: true, removed: false };
    frozenList.push(node);
    if (setData.tail) {
      setData.tail.next = node;
      setData.tail = node;
    } else {
      setData.head = setData.tail = node;
    }
    setData.size++;
    return;
  }

  // Fast path (O(1))
  if (setData.index[key]) return;

  var node = { value: value, next: null, prev: setData.tail, key: key, removed: false };
  setData.index[key] = node;

  if (setData.tail) {
    setData.tail.next = node;
    setData.tail = node;
  } else {
    setData.head = setData.tail = node;
  }
  setData.size++;
}
