package esmeta.es.util.polyfill.completion.rules.structural

import esmeta.es.util.polyfill.*
import esmeta.es.util.polyfill.completion.*
import esmeta.es.util.polyfill.PolyfillStep.*
import esmeta.lang.*

/** reject a try-catch step in the steps to erase
  *
  * Erasure introduces try-catch steps (see [[Eraser.wrap]]) but is never given
  * one: the metalanguage has none, and neither do the rewrites before erasure.
  * Typing one would need the environment at every step of the try block, where
  * the catch block may start from, so it is rejected rather than typed.
  */
object TryCatchTransform extends EraseRule {
  def apply(
    step: PolyfillStep,
    config: Config,
    rewriter: Rewriter,
  ): Option[Config] =
    step match {
      case _: Wrapped => Eraser.unsupportedCompletion("TryCatchToErase")
      case _          => None
    }
}
