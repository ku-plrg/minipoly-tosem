package esmeta.es.util.polyfill.completion.rules.structural

import esmeta.es.util.polyfill.*
import esmeta.es.util.polyfill.completion.*
import esmeta.es.util.polyfill.PolyfillStep.*
import esmeta.lang.*

/** rewrite the body of a loop step */
object LoopStepTransform extends EraseRule {
  def apply(
    step: PolyfillStep,
    config: Config,
    rewriter: Rewriter,
  ): Option[Config] =
    step match {
      case Loop(header, body) =>
        // rewrite the body from the environment at the head of the loop, until
        // it is stable; only the last rewrite is kept, so it takes the fresh
        // names the earlier ones took
        val fresh = rewriter.freshState
        val (head, newBody) = Typing.loop(config.env) { head =>
          rewriter.freshState = fresh
          val Config(after, steps) =
            rewriter.transform(body, config(head).clear)
          (after, steps.toSteps)
        }
        Some(config(head) :+ Loop(header, newBody))
      case _ => None
    }
}
