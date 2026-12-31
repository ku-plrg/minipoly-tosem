var getFastKey = require("./getFastkey");

// The live node of `value` in the linked SetData, or undefined when there is
// none. The element is the `value` of the node.
module.exports = function (setData, value) {
  var key = getFastKey(value);

  if (key === "FROZEN") {
    var frozenList = setData.frozen;
    for (var i = 0; i < frozenList.length; i++) {
      if (frozenList[i].value === value) return frozenList[i];
    }
    return undefined;
  }

  return setData.index[key];
};
