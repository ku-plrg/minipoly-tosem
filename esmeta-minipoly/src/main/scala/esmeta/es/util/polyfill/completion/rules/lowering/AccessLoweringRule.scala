package esmeta.es.util.polyfill.completion.rules.lowering

import esmeta.es.util.polyfill.*
import esmeta.es.util.polyfill.access.AccessLowerer
import esmeta.es.util.polyfill.completion.*

/** lower the internal slot accesses of a step, hoisting the slot reads it
  * cannot hold before it, and rewrite the lowered step
  *
  * A lowered step has no slot access left, so the rule does not apply to it
  * again and the other rules rewrite it.
  */
object AccessLoweringRule extends EraseRule {
  def apply(
    step: PolyfillStep,
    config: Config,
    rewriter: Rewriter,
  ): Option[Config] =
    val lowerer =
      AccessLowerer(rewriter.access, rewriter.unit, () => rewriter.fresh())
    val lowered = lowerer.walk(step)
    Option.when(lowered != step)(
      rewriter.transform(lowered, lowerer.hoisted.foldLeft(config)(_ :+ _)),
    )
}
