// Empty every entry of the linked MapData at once, instead of removing the
// entries one by one: mark each node removed and drop the whole index. A
// removed node loses its link to its predecessor, so an iterator suspended at
// it rewinds to the start of the list and still visits entries added later,
// as the specification requires.
var $ObjectCreate = Object.create;
module.exports = function (mapData) {
  var node = mapData.head;
  while (node) {
    node.removed = true;
    if (node.prev) node.prev = node.prev.next = null;
    node = node.next;
  }
  mapData.head = mapData.tail = null;
  mapData.index = $ObjectCreate(null);
  mapData.frozen = [];
  mapData.size = 0;
};
