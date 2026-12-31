// Unlink a live `node`, as SetDataFind or SetDataIterate returned it, from the
// linked SetData. The node keeps its prev and next, so SetDataIterate can
// still continue from it.
module.exports = function (setData, node) {
  if (node.frozen) {
    var frozenList = setData.frozen;
    for (var i = 0; i < frozenList.length; i++) {
      if (frozenList[i] === node) {
        frozenList.splice(i, 1);
        break;
      }
    }
  } else {
    delete setData.index[node.key];
  }

  if (node.prev) node.prev.next = node.next;
  else setData.head = node.next;

  if (node.next) node.next.prev = node.prev;
  else setData.tail = node.prev;

  node.removed = true;
  setData.size--;
};
