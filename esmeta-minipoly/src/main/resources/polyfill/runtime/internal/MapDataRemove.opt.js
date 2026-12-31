// Unlink a live `entry`, as MapDataFind or MapDataIterate returned it, from the
// linked MapData. The entry keeps its prev and next, so MapDataIterate can
// still continue from it.
module.exports = function (mapData, entry) {
  if (entry.frozen) {
    var frozenList = mapData.frozen;
    for (var i = 0; i < frozenList.length; i++) {
      if (frozenList[i] === entry) {
        frozenList.splice(i, 1);
        break;
      }
    }
  } else {
    delete mapData.index[entry.key];
  }

  if (entry.prev) entry.prev.next = entry.next;
  else mapData.head = entry.next;

  if (entry.next) entry.next.prev = entry.prev;
  else mapData.tail = entry.prev;

  entry.removed = true;
  mapData.size--;
};
