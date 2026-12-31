package esmeta.es.util.polyfill.dsl

import esmeta.lang.*
import esmeta.lang.util.Walker as LangWalker
import esmeta.spec.Algorithm

import AstExtensions.*

class DSLPath(dslDir: String, stats: TransformStats = TransformStats())
  extends TransformPath {

  def apply(targets: List[Algorithm]) = {
    val rules = DSLRuleParser.parseDir(dslDir)
    targets.map { algo =>
      algo.copy(body = pass(algo.body.flatten, rules, stats))
    }
  }

  private def pass(
    body: Step,
    rules: List[Rule[LangElem]],
    stats: TransformStats,
  ): Step =
    rules.foldLeft(inClosures(body, rules, stats)) { (curr, rule) =>
      val astep = Analyzer.analyze(curr)
      Transformer.transformStep(rule, astep, Some(stats))
    }

  /** apply the rules to the body of each abstract closure of the specification
    *
    * The analysis and the matching walk steps, and a closure is an expression
    * inside one step, so its body is rewritten here as a body of its own. This
    * runs before the rules of the enclosing body, so the closures a rule itself
    * introduces are not visited again.
    */
  private def inClosures(
    body: Step,
    rules: List[Rule[LangElem]],
    stats: TransformStats,
  ): Step =
    new LangWalker {
      override def walk(expr: Expression): Expression = expr match
        case AbstractClosureExpression(params, captured, closureBody) =>
          AbstractClosureExpression(
            params,
            captured,
            pass(closureBody, rules, stats),
          )
        case _ => super.walk(expr)
    }.walk(body)
}
