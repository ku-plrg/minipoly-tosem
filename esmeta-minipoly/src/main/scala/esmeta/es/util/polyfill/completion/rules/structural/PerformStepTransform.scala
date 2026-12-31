package esmeta.es.util.polyfill.completion.rules.structural

import esmeta.es.util.polyfill.*
import esmeta.es.util.polyfill.completion.*
import esmeta.es.util.polyfill.PolyfillStep.*

/** rewrite the closures passed to an operation a step performs, e.g. the
  * callback of `IN__MapDataIterate` the DSL rules introduce
  */
object PerformStepTransform extends EraseRule {
  def apply(
    step: PolyfillStep,
    config: Config,
    rewriter: Rewriter,
  ): Option[Config] =
    step match {
      case Perform(expr @ PolyfillExpr.Invoke(_, args, _))
          if args.exists(_.isInstanceOf[PolyfillExpr.Closure]) =>
        Some(config :+ Perform(rewriter.transformExpr(expr, config)._1))
      case _ => None
    }
}
