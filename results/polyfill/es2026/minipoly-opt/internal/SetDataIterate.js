// The live node that follows `last` in the linked SetData, or undefined when
// there is none; `last` is the node visited most recently, undefined to start.
// The element is the `value` of the node. If `last` was removed meanwhile,
// rewind to its closest live predecessor first, so that elements added after
// the removal are still visited.
module.exports = function (setData, last) {
  var anchor = last;
  while (anchor && anchor.removed) anchor = anchor.prev;
  var node = anchor ? anchor.next : setData.head;
  while (node && node.removed) node = node.next;
  return node || undefined;
}
