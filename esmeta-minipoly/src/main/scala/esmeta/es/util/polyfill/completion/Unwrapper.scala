package esmeta.es.util.polyfill.completion

import esmeta.es.util.polyfill.*
import esmeta.es.util.polyfill.completion.CompletionType.*
import esmeta.es.util.polyfill.util.Walker as PolyfillWalker
import esmeta.lang.*
import esmeta.lang.PredicateConditionOperator.*
import esmeta.util.BaseUtils.*

/** erase completion records from expressions, by unwrapping `[[Value]]`
  * accesses and splitting completion arguments into a flag and a value
  *
  * Both depend on the type of a variable where it is used, so each variable the
  * unwrapper decides on is tagged with the decision (`comp_split`,
  * `comp_plain`, or replaced by its `value_unwrapped` value) and left alone
  * afterwards: a step is walked again when the step containing it is appended,
  * with the environment at the end of that step, which must not change the
  * decision.
  *
  * The traversal of the polyfill step language is inherited; only the
  * expression case carries the rewriting.
  */
class ValueAccessUnwrapper(env: TypeEnv) extends PolyfillWalker {

  /** the tag of a variable decided to hold no completion */
  private val Plain = "comp_plain"

  /** abstract operations that construct completion records */
  private val CompletionAOs =
    Set(
      "Completion",
      "NormalCompletion",
      "ThrowCompletion",
      "AbruptCompletion",
      "ReturnCompletion",
    )

  /** the flag of a completion an abstract operation constructs, if it is of one
    * kind
    */
  private def flagOf(name: String): Option[String] = name match
    case "NormalCompletion"                     => Some(Kind.N.flag)
    case "ThrowCompletion" | "AbruptCompletion" => Some(Kind.T.flag)
    case "ReturnCompletion"                     => Some(Kind.R.flag)
    case _                                      => None

  override def walk(expr: PolyfillExpr): PolyfillExpr = expr match {
    case completionAO @ PolyfillExpr.Invoke(name, args, _)
        if CompletionAOs.contains(name) =>
      if (args.length > 1)
        raise(
          s"Completion AO Call should contain up to one argument:\n\t$completionAO",
        )
      args.head
    case PolyfillExpr.Invoke(name, args, tag) =>
      PolyfillExpr.Invoke(name, args.flatMap(splitCompletionArg), tag)
    case _ => super.walk(expr)
  }

  /** split an argument that names a completion into its flag and its value */
  private def splitCompletionArg(arg: PolyfillExpr): List[PolyfillExpr] =
    arg match {
      case PolyfillExpr.LangExpr(
            x @ ReferenceExpression(v @ Variable(targetVar, nt, _, _)),
          ) if nt.isEmpty =>
        env(targetVar) match {
          case ty if ty.isCompletion =>
            List(
              PolyfillExpr.LangExpr(
                ReferenceExpression(Variable(s"${targetVar}_flag", None)),
              ),
              PolyfillExpr.LangExpr(x.copy(v.copy(nt = Some("comp_split")))),
            )
          case _ =>
            List(PolyfillExpr.LangExpr(x.copy(v.copy(nt = Some(Plain)))))
        }
      case PolyfillExpr.Invoke(innerCallName, innerArgs, _)
          if CompletionAOs.contains(innerCallName) =>
        flagOf(innerCallName) match {
          case Some(flag) =>
            List(PolyfillExpr.LangExpr(EnumLiteral(flag))) ++ innerArgs
          case None if innerCallName == "Completion" =>
            raise(s"Cannot unpack the raw completion object: $arg")
          case _ => List(walk(arg))
        }
      case x => List(walk(x))
    }

  override def walk(expr: Expression): Expression = expr match {
    case ReferenceExpression(
          Access(v @ Variable(varName, None, _, _), "Value", kind, form),
        ) =>
      env(varName) match {
        case NotCompletion =>
          ReferenceExpression(
            Access(v.copy(nt = Some(Plain)), "Value", kind, form),
          )
        case _ =>
          ReferenceExpression(Variable(varName, Some("value_unwrapped")))
      }
    case completionAO @ InvokeAbstractOperationExpression(name, args, _)
        if CompletionAOs.contains(name) =>
      if (args.length > 1)
        raise(
          s"Completion AO Call should contain up to one argument:\n\t$completionAO",
        )
      args.head
    case aoExpr @ InvokeAbstractOperationExpression(name, args, _) =>
      val newArgs = args.flatMap {
        case x @ ReferenceExpression(v @ Variable(targetVar, nt, _, _))
            if nt.isEmpty =>
          env(targetVar) match {
            case ty if ty.isCompletion =>
              List(
                ReferenceExpression(Variable(s"${targetVar}_flag", None)),
                x.copy(v.copy(nt = Some("comp_split"))),
              )
            case _ => Some(x.copy(v.copy(nt = Some(Plain))))
          }
        case c @ InvokeAbstractOperationExpression(
              innerCallName,
              innerArgs,
              _,
            ) if CompletionAOs.contains(innerCallName) =>
          if (innerArgs.length > 1)
            raise(
              s"Completion AO Call should contain up to one argument:\n\t$c",
            )
          flagOf(innerCallName) match {
            case Some(flag) => List(EnumLiteral(flag), innerArgs.head)
            case None if innerCallName == "Completion" =>
              raise(
                s"Cannot unpack the raw completion object: $c",
              )
            case _ => Some(c.copy(args = innerArgs.map(walk)))
          }
        case x => Some(walk(x))
      }
      aoExpr.copy(args = newArgs)
    case _ => super.walk(expr)
  }
}

/** an `if` step checking the completion type of a variable, e.g. `if x is an
  * abrupt completion, ...`
  */
object CompletionCheckPattern {
  def unapply(cond: Condition): Option[(CompletionType, String)] =
    traverseCondition(cond)

  private def traverseCondition(
    cond: Condition,
  ): Option[(CompletionType, String)] =
    cond match {
      case PredicateCondition(expr, neg, op) =>
        op match {
          case Abrupt | Throw | Return | Normal if neg =>
            Eraser.unsupportedCompletion("NegatedCompletionCheck")
          // the kinds each check holds for; none of them is a pluralOp
          case Abrupt => Some((MayAbrupt, extractVarName(expr.head)))
          case Throw  => Some((MayThrow, extractVarName(expr.head)))
          case Return => Some((MayReturn, extractVarName(expr.head)))
          case Normal => Some((MayNormal, extractVarName(expr.head)))
          case _      => None
        }
      case CompoundCondition(left, op, right) =>
        traverseCondition(left).orElse(traverseCondition(right))
      case _ => None
    }

  private def extractVarName(expr: Expression) = expr match {
    case ReferenceExpression(Variable(x, _, _, _)) => x
    case err =>
      raise(
        s"Expected Reference Expression for extractVarName, but got '${err.toString}'",
      )
  }
}
