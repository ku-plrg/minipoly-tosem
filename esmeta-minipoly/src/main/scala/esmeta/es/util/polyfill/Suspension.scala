package esmeta.es.util.polyfill

import esmeta.es.util.polyfill.dsl.TransformPath
import esmeta.lang.*
import esmeta.lang.util.{UnitWalker as LangUnitWalker, Walker as LangWalker}
import esmeta.spec.*
import esmeta.ty.{ReturnT, ValueTy}

/** the operations of the specification that suspend an algorithm
  *
  * The specification suspends the running execution context with one step:
  * "Resume _callerContext_ passing _x_. If _context_ is ever resumed again, let
  * _completion_ be the Completion Record with which it is resumed." An
  * operation whose steps contain it is a pause: evaluation stops at its call,
  * and goes on from there with the completion it is resumed with.
  *
  * Which operations those are, and whether a return completion may resume them,
  * is read off the specification here, and every call of one is marked as
  * `IN__Suspend(operation, mayReturn, argument)`. Completion erasure and the
  * state machine know a pause by that mark alone, so neither names an
  * operation.
  */
class Suspension(spec: Spec) extends TransformPath {
  import Suspension.*

  /** the pauses, each with whether a return completion may resume it */
  lazy val primitives: Map[String, Boolean] = (for {
    algo <- spec.algorithms
    if suspendsContext(algo.body)
  } yield algo.name -> mayReturn(algo.head.retTy)).toMap

  /** mark the pauses in the bodies of the given algorithms */
  def apply(targets: List[Algorithm]): List[Algorithm] =
    targets.map(algo => algo.copy(body = mark(algo.body)))

  /** mark the pauses in the given steps */
  def mark(body: Step): Step = marker.walk(body)

  private val marker = new LangWalker {
    override def walk(expr: Expression): Expression = super.walk(expr) match
      case InvokeAbstractOperationExpression(name, args, tag)
          if primitives.contains(name) =>
        val flag = if (primitives(name)) TrueLiteral() else FalseLiteral()
        InvokeAbstractOperationExpression(
          MARK,
          StringLiteral(name) :: flag :: args,
          tag,
        )
      case expr => expr
  }

  /** whether the steps suspend the running execution context */
  private def suspendsContext(body: Step): Boolean =
    var found = false
    new LangUnitWalker {
      override def walk(step: Step): Unit = step match
        case _: ResumeStep => found = true
        case _             => super.walk(step)
    }.walk(body)
    found

  /** whether an operation of this return type may give a return completion; one
    * whose type is not known may
    */
  private def mayReturn(retTy: Type): Boolean = retTy.ty match
    case ty: ValueTy => ReturnT <= ty
    case _           => true
}

object Suspension {

  /** the internal operation a pause is marked as */
  val MARK = "IN__Suspend"

  /** a marked pause written as a metalanguage call: the operation, whether a
    * return completion may resume it, and its argument
    */
  object PauseCall {
    def unapply(expr: Expression): Option[(String, Boolean, Expression)] =
      expr match
        case ReturnIfAbruptExpression(inner, _) => unapply(inner)
        case InvokeAbstractOperationExpression(
              MARK,
              List(StringLiteral(name, _), flag: BooleanLiteral, arg),
              _,
            ) =>
          Some((name, flag == TrueLiteral(), arg))
        case _ => None
  }

  /** a marked pause written as a pipeline-language call */
  object Pause {
    import PolyfillExpr.*
    def unapply(expr: PolyfillExpr): Option[(String, Boolean, PolyfillExpr)] =
      expr match
        case LangExpr(PauseCall(name, flag, arg)) =>
          Some((name, flag, LangExpr(arg)))
        case Invoke(
              MARK,
              List(
                LangExpr(StringLiteral(name, _)),
                LangExpr(flag: BooleanLiteral),
                arg,
              ),
              _,
            ) =>
          Some((name, flag == TrueLiteral(), arg))
        case _ => None
  }
}
