var getFastKey = require("./getFastkey");

// The live entry of `key` in the linked MapData, or undefined when there is
// none. An entry carries Key and Value, so it stands for the spec's Record.
module.exports = function (mapData, key) {
  var fastKey = getFastKey(key);

  if (fastKey === "FROZEN") {
    var frozenList = mapData.frozen;
    for (var i = 0; i < frozenList.length; i++) {
      if (frozenList[i].Key === key) return frozenList[i];
    }
    return undefined;
  }

  return mapData.index[fastKey];
};
