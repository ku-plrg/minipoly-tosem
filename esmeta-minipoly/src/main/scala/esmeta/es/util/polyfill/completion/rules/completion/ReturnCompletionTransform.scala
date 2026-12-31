package esmeta.es.util.polyfill.completion.rules.completion

import esmeta.es.util.polyfill.*
import esmeta.es.util.polyfill.completion.*
import esmeta.es.util.polyfill.completion.CompletionType.*
import esmeta.es.util.polyfill.PolyfillExpr.*
import esmeta.es.util.polyfill.PolyfillStep.*
import esmeta.lang.*

/** erase a return of a completion */
object ReturnCompletionTransform extends EraseRule {
  def apply(
    step: PolyfillStep,
    config: Config,
    rewriter: Rewriter,
  ): Option[Config] = step match
    case Return(value) =>
      callOf(value, config, rewriter) match
        // a throw completion leaves as an exception, and a return completion
        // as a tagged result, so the result is returned as it is
        case Some((call, _)) =>
          Some(config :+ ReturnPass(rewriter.transformExpr(call, config)._1))
        case None => returned(value, config)
    case _ => None

  private def returned(value: PolyfillExpr, config: Config): Option[Config] =
    value match
      case Invoke("ReturnCompletion", List(v), _) =>
        Some(config :+ ReturnWithKind(v, None))
      case LangExpr(
            ReturnIfAbruptExpression(
              ReferenceExpression(Variable(name, _, _, _)),
              true,
            ),
          ) =>
        Some(config :+ returnOf(name, config(name)))
      // ReturnThrowTransform takes T only
      case LangExpr(ReferenceExpression(Variable(name, _, _, _)))
          if config(name).isCompletion &&
          config(name) != MayNormal && config(name) != MayThrow =>
        Some(config :+ returnOf(name, config(name)))
      case _ => None

  /** a call that may return R */
  private def callOf(
    value: PolyfillExpr,
    config: Config,
    rewriter: Rewriter,
  ): Option[(PolyfillExpr, Boolean)] =
    val (call, check) = value match
      case LangExpr(ReturnIfAbruptExpression(e, true)) =>
        (PolyfillExpr.lift(e), true)
      case _ => (value, false)
    if (rewriter.mayReturn(call, config.env)) Some((call, check)) else None

  /** return `name` of type `ty` */
  private def returnOf(name: String, ty: CompletionType): PolyfillStep =
    val value = LangExpr(ReferenceExpression(Variable(name, None)))
    val rest = ty -- MayThrow
    val ret =
      if (!rest.kinds(Kind.R)) Return(value)
      else if (rest == MayReturn) ReturnWithKind(value, None)
      else ReturnWithKind(value, Some(flagIs(s"${name}_flag", MayReturn)))
    if (ty == MayThrow) Rethrow(name)
    else if (ty.kinds(Kind.T))
      Branch(
        flagIs(s"${name}_flag", MayThrow),
        Rethrow(name),
        Some(ret),
        IfStep.ElseConfig(),
      )
    else ret
}
