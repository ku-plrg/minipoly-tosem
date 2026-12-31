// The live node that follows `last` in the linked MapData, or undefined when
// there is none; `last` is the node visited most recently, undefined to start.
// A node carries Key and Value, so it stands for the entry itself. If `last`
// was removed meanwhile, rewind to its closest live predecessor first, so that
// entries added after the removal are still visited.
module.exports = function (mapData, last) {
  var anchor = last;
  while (anchor && anchor.removed) anchor = anchor.prev;
  var node = anchor ? anchor.next : mapData.head;
  while (node && node.removed) node = node.next;
  return node || undefined;
}
