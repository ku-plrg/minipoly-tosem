package esmeta.es.util.polyfill.completion.rules.completion

import esmeta.es.util.polyfill.*
import esmeta.es.util.polyfill.completion.*
import esmeta.es.util.polyfill.completion.CompletionType.*
import esmeta.es.util.polyfill.PolyfillStep.*
import esmeta.lang.*

/** rewrite an explicit completion check (`if x is an abrupt completion, ...`)
  *
  * The check is dropped when the type of the checked variable decides it (see
  * [[Typing.decide]]) and there is no else branch; otherwise it is tagged so
  * that [[CompletionCheckTransform]] can rebase it on the completion flag of
  * the variable.
  */
object CompletionCheckRule extends EraseRule {
  def apply(
    step: PolyfillStep,
    config: Config,
    rewriter: Rewriter,
  ): Option[Config] =
    step match {
      case Branch(cond, thenStep, elseStep, elseConfig) =>
        cond match {
          case cond @ CompletionCheckPattern(checkType, targetVar) =>
            // the then branch sees the variable narrowed by the check
            val newConfig =
              bound(
                config,
                targetVar,
                Typing.narrow(checkType, config(targetVar))._1,
              )
            // a check the type of its variable decides needs no flag check:
            // its then branch always runs, or never does; only a check that
            // is the whole condition, and has no else branch, is decided
            val decided = cond match
              case _: PredicateCondition if elseStep.isEmpty =>
                Typing.decide(checkType, config(targetVar))
              case _ => None
            if (decided.contains(true))
              Some(rewriter.transform(thenStep, newConfig))
            else if (decided.contains(false)) Some(config)
            else
              Some(
                rewriter.transform(
                  CompletionCheck(
                    targetVar,
                    checkType,
                    s"${targetVar}_flag",
                    cond,
                    thenStep,
                    elseStep,
                    elseConfig,
                  ),
                  // narrowed in each branch by CompletionCheckTransform
                  config,
                ),
              )
          case _ => None
        }

      case _ => None
    }
}
