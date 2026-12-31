// Empty every entry of the linked SetData at once, instead of removing the
// entries one by one: mark each node removed and drop the whole index. A
// removed node loses its link to its predecessor, so an iterator suspended at
// it rewinds to the start of the list and still visits entries added later,
// as the specification requires.
var $ObjectCreate = Object.create;
module.exports = function (setData) {
  var node = setData.head;
  while (node) {
    node.removed = true;
    if (node.prev) node.prev = node.prev.next = null;
    node = node.next;
  }
  setData.head = setData.tail = null;
  setData.index = $ObjectCreate(null);
  setData.frozen = [];
  setData.size = 0;
};
