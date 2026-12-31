"use strict";

// Installs the generated polyfills. Each module is side-effecting:
// a member of a host built-in is defined only when the host lacks it,
// but a built-in generated from scratch (e.g., Map, Set, WeakMap,
// WeakSet, Promise) always replaces the host's one.

require("./Array.from");
require("./Array.isArray");
require("./Array.of");
require("./Array.prototype.at");
require("./Array.prototype.copyWithin");
require("./Array.prototype.entries");
require("./Array.prototype.every");
require("./Array.prototype.fill");
require("./Array.prototype.filter");
require("./Array.prototype.find");
require("./Array.prototype.findIndex");
require("./Array.prototype.findLast");
require("./Array.prototype.findLastIndex");
require("./Array.prototype.flat");
require("./Array.prototype.flatMap");
require("./Array.prototype.forEach");
require("./Array.prototype.includes");
require("./Array.prototype.indexOf");
require("./Array.prototype.keys");
require("./Array.prototype.lastIndexOf");
require("./Array.prototype.map");
require("./Array.prototype.reduce");
require("./Array.prototype.reduceRight");
require("./Array.prototype.some");
require("./Array.prototype.toReversed");
require("./Array.prototype.toSorted");
require("./Array.prototype.toSpliced");
require("./Array.prototype.values");
require("./Array.prototype.with");
require("./Array.prototype[%Symbol.unscopables%]");
require("./ArrayIteratorPrototype.next");
require("./AsyncFromSyncIteratorPrototype.next");
require("./AsyncFromSyncIteratorPrototype.return");
require("./AsyncFromSyncIteratorPrototype.throw");
require("./Iterator");
require("./IteratorHelperPrototype.next");
require("./IteratorHelperPrototype.return");
require("./Map");
require("./MapIteratorPrototype.next");
require("./Promise");
require("./Set");
require("./SetIteratorPrototype.next");
require("./String.fromCodePoint");
require("./String.prototype.at");
require("./String.prototype.codePointAt");
require("./String.prototype.endsWith");
require("./String.prototype.includes");
require("./String.prototype.isWellFormed");
require("./String.prototype.padEnd");
require("./String.prototype.padStart");
require("./String.prototype.replaceAll");
require("./String.prototype.startsWith");
require("./String.prototype.toWellFormed");
require("./String.prototype.trim");
require("./String.prototype.trimEnd");
require("./String.prototype.trimStart");
require("./String.raw");
require("./StringIteratorPrototype.next");
require("./WeakMap");
require("./WeakSet");
require("./WrapForValidIteratorPrototype.next");
require("./WrapForValidIteratorPrototype.return");
