// Second prelude for every Test262 run, after the bundle under test.
// test262-harness inserts the prelude after the harness includes, so
// wellKnownIntrinsicObjects.js has already read the intrinsics from the native
// built-ins that the bundle then deletes and replaces. Reading them again here
// makes getWellKnownIntrinsicObject return the intrinsics of the environment
// the test runs in. The harness file does not define the table otherwise.
if (typeof WellKnownIntrinsicObjects !== "undefined") {
  WellKnownIntrinsicObjects.forEach(function (wkio) {
    var actual;
    try {
      actual = new Function("return " + wkio.source)();
    } catch (exception) {
      // Nothing to do here.
    }
    wkio.value = actual;
  });
}
