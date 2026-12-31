// PrepareForTailCall
// https://tc39.es/ecma262/#sec-preparefortailcall
// The step discards the resources of the running execution context, which a
// function cannot do to its own context. Engines that implement proper tail
// calls do it for the call that follows, so this is a no-op.
function AO__PrepareForTailCall() {}

module.exports = AO__PrepareForTailCall;
