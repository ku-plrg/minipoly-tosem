package esmeta.es.util.polyfill.completion.rules.completion

import esmeta.es.util.polyfill.*
import esmeta.es.util.polyfill.completion.*
import esmeta.es.util.polyfill.completion.CompletionType.*
import esmeta.es.util.polyfill.completion.Eraser.*
import esmeta.es.util.polyfill.PolyfillStep.*
import esmeta.lang.*
import esmeta.lang.BinaryConditionOperator.Eq

/** rewrite a completion check produced by [[CompletionCheckRule]] */
object CompletionCheckTransform extends EraseRule {
  def apply(
    step: PolyfillStep,
    config: Config,
    rewriter: Rewriter,
  ): Option[Config] =
    step match {
      case CompletionCheck(
            targetVar,
            checkType,
            flagVar,
            cond,
            thenStep,
            elseStep,
            elseConfig,
          ) =>
        val env = config.env
        val (thenType, elseType) = Typing.narrow(checkType, env(targetVar))

        val Config(thenOptEnv, thenSteps) =
          rewriter.transform(thenStep, Config(env + (targetVar -> thenType)))
        val newThen = thenSteps.toSteps
        val (newElse, elseOptEnv) = elseStep match {
          case Some(e) =>
            val Config(eEnv, steps) =
              rewriter.transform(e, Config(env + (targetVar -> elseType)))
            (Some(steps.toSteps), eEnv)
          case None => (None, env + (targetVar -> elseType))
        }
        val mergedEnv = Typing.merge(
          thenOptEnv,
          isTerminal(thenStep),
          elseOptEnv,
          elseStep.map(isTerminal),
        )

        val flagCheck = flagIs(flagVar, checkType)
        // the condition is evaluated before the branches, and unwrapped there
        val before = ValueAccessUnwrapper(config.env).walk(cond)
        Some(
          rebaseCondition(before, Map(targetVar -> flagCheck)) match {
            case Some(newCond) =>
              config(mergedEnv) :+ Branch(
                newCond,
                newThen,
                newElse,
                elseConfig,
              )
            case None if newElse.isEmpty => config(mergedEnv) :+ newThen
            case None => unsupportedCompletion("CompletionCheckWithElse")
          },
        )
      case _ => None
    }
}
