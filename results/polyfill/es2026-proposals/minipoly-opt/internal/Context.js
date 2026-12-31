"use strict";
// Execution contexts (ECMA-262, 9.4) and the execution context stack.
//
// The specification suspends an algorithm by saving its execution context and
// later resumes that context. A JavaScript function cannot stop in the middle,
// so an algorithm that may suspend is generated as a state machine
// (StateMachine.scala), and an execution context is a plain object that holds
// the machine to run when it is resumed. The steps of the specification that
// manipulate contexts are translated to the operations below (Translator.scala):
//
//   the running execution context                         running()
//   a copy of ctx                                         copy(ctx)
//   Push ctx onto the execution context stack             push(ctx)
//   Remove ctx from the execution context stack           pop()
//   Set the code evaluation state of ctx such that when
//     evaluation is resumed, closure will be called       setState(ctx, closure)
//   Resume the suspended evaluation of ctx using c;
//     let result be the value returned                    resume(ctx, type, value)
//
// The step that suspends a context, "Resume callerContext passing x. If ctx is
// ever resumed again, ...", is not here: it is where the generated state
// machine returns, with x as the value of its record.
var IN__ReturnCompletion = require("./ReturnCompletion");
var ENUM__normal = require("./Enum")("normal");

var stack = [];

// the context of the code that calls a built-in function
var base = {};

module.exports = {
  running: function () {
    return stack.length ? stack[stack.length - 1] : base;
  },
  push: function (ctx) {
    stack.push(ctx);
  },
  pop: function () {
    stack.pop();
  },
  copy: function (ctx) {
    var copied = {};
    for (var key in ctx) copied[key] = ctx[key];
    return copied;
  },
  setState: function (ctx, machine) {
    ctx.resume = machine;
  },
  // One call runs the machine of ctx from where it paused to its next pause
  // or to its end. Either way the computation gives a value back to the
  // context that resumed it: the value it suspends with, or the value its
  // closure returns. A throw propagates as a JavaScript exception.
  resume: function (ctx, type, value) {
    var record = arguments.length > 1 ? ctx.resume(type, value) : ctx.resume(ENUM__normal, undefined);
    return record.ret ? IN__ReturnCompletion(record.value) : record.value;
  },
};
