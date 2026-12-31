var scheduler;
// Node v11
if (typeof queueMicrotask === 'function') {
  scheduler = queueMicrotask;
}
// Node v11 >=
else if (typeof process !== 'undefined' && typeof process.nextTick === 'function') {
  scheduler = process.nextTick;
}
else {
  // A microtask of the engine's own promises: an async function returns
  // one even when the global Promise is replaced (e.g. a vm context)
  var resolved;
  try {
    resolved = Function("return (async function () {})()")();
  } catch (e) {}
  var then = resolved && resolved.then;
  if (typeof then === 'function') {
    // the job's result is dropped, never resolved as a thenable
    scheduler = function(fn) { then.call(resolved, function() { fn(); }); };
  }
  // Fallback
  else {
    scheduler = function(fn) { setTimeout(fn, 0); };
  }
}

module.exports = function(job, realm) {
  scheduler(job);
};
