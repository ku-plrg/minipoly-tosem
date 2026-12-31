"use strict";
// A boxed return completion (see CompletionPath in completion/Eraser.scala)
function IN__ReturnCompletion(value) {
  if (!(this instanceof IN__ReturnCompletion)) return new IN__ReturnCompletion(value);
  this.value = value;
}

module.exports = IN__ReturnCompletion;
