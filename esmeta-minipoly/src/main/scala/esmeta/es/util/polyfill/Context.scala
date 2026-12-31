package esmeta.es.util.polyfill

import esmeta.es.util.polyfill.dsl.TransformPath
import esmeta.lang.*
import esmeta.lang.util.{UnitWalker as LangUnitWalker, Walker as LangWalker}
import esmeta.spec.*

/** the steps of the specification on execution contexts
  *
  * An algorithm that suspends is a state machine (see [[StateMachine]]), and an
  * execution context is an object of the runtime (`internal/Context.js`) that
  * holds the machine to run when it is resumed. The steps that install, push,
  * remove and resume a context are translated one by one (see [[Translator]]);
  * two of them need a mark of their own in the pipeline language, given here.
  */
object Context {

  /** the runtime module of execution contexts */
  val MODULE = "Context"

  /** `Resume the suspended evaluation of ctx using c`: the context and the
    * completion record it is resumed with
    */
  val RESUME = "%Resume"

  /** a call of a closure that runs in the execution context of its caller: the
    * closure, which is a machine
    */
  val CALL = "%CallInContext"

  /** `a copy of ctx`, of an execution context: the context */
  val COPY = "%CopyContext"

  /** the operations a built-in function that suspends starts with, the
    * `[[Async]]` branch of BuiltinCallOrConstruct (see [[Translator]]), which
    * no built-in function calls by itself
    */
  val ENTRY = List("NewPromiseCapability", "AsyncFunctionStart")
}

/** the steps of a pause up to where it suspends
  *
  * A pause (see [[Suspension]]) is an operation that ends with
  *
  *   1. Resume _callerContext_ passing _x_. If _context_ is ever resumed again,
  *      let _completion_ be the Completion Record with which it is resumed.
  *   1. Return _completion_.
  *
  * The state machine of its caller stops at the call and takes what it is
  * resumed with as the result of the call, which is the last step. What is left
  * of the operation is its steps before that, with _x_ as their result: a plain
  * function, which the machine calls for the value it stops with.
  */
class PauseOperation(suspension: Suspension) extends TransformPath {
  def apply(targets: List[Algorithm]): List[Algorithm] = targets.map { algo =>
    val body = ContextCopies(algo.body)
    if (suspension.primitives.contains(algo.name))
      algo.copy(body = PauseOperation.cut(body))
    else algo.copy(body = body)
  }
}

/** name the result of a pause that is an argument
  *
  * `Return ? F(? Await(_x_))` becomes `Let _t_ be ? Await(_x_)` followed by
  * `Return ? F(_t_)`, so that every pause is the expression of a step, which is
  * where a state machine can stop.
  */
object PauseArguments extends TransformPath {
  def apply(targets: List[Algorithm]): List[Algorithm] =
    targets.map(algo => algo.copy(body = hoister.walk(algo.body)))

  private var count = 0
  private def fresh: Variable = { count += 1; Variable(s"_paused$count") }

  private val hoister = new LangWalker {
    override def walk(step: Step): Step = super.walk(step) match
      case LetStep(x, e)  => hoisting(e)(LetStep(x, _))
      case SetStep(x, e)  => hoisting(e)(SetStep(x, _))
      case PerformStep(e) => hoisting(e)(PerformStep(_))
      case ReturnStep(e)  => hoisting(e)(ReturnStep(_))
      case step           => step
  }

  /** the step of `expr` after the steps naming the pauses in its arguments */
  private def hoisting(expr: Expression)(f: Expression => Step): Step =
    val pre = scala.collection.mutable.ListBuffer[Step]()
    val top = this.top(expr, pre)
    if (pre.isEmpty) f(top)
    else BlockStep(StepBlock((pre.toList :+ f(top)).map(SubStep(Nil, _))))

  /** the expression of a step: a call at its top stays where it is, also under
    * `?` and `Completion`
    */
  private def top(
    expr: Expression,
    pre: scala.collection.mutable.ListBuffer[Step],
  ): Expression = expr match
    case ReturnIfAbruptExpression(e, check) =>
      ReturnIfAbruptExpression(top(e, pre), check)
    case InvokeAbstractOperationExpression("Completion", List(e), tag) =>
      InvokeAbstractOperationExpression("Completion", List(top(e, pre)), tag)
    case InvokeAbstractOperationExpression(name, args, tag) =>
      InvokeAbstractOperationExpression(name, args.map(nested(_, pre)), tag)
    case _ => expr

  /** an argument: a pause in it is named before the step */
  private def nested(
    expr: Expression,
    pre: scala.collection.mutable.ListBuffer[Step],
  ): Expression = expr match
    case Suspension.PauseCall(_, _, _) =>
      val named = expr match
        case ReturnIfAbruptExpression(e, check) =>
          ReturnIfAbruptExpression(top(e, pre), check)
        case e => top(e, pre)
      val x = fresh
      pre += LetStep(x, named)
      ReferenceExpression(x)
    case ReturnIfAbruptExpression(e, check) =>
      ReturnIfAbruptExpression(nested(e, pre), check)
    case InvokeAbstractOperationExpression(name, args, tag) =>
      InvokeAbstractOperationExpression(name, args.map(nested(_, pre)), tag)
    case _ => expr
}

/** mark the copies of an execution context
  *
  * `Let _asyncContext_ be a copy of _runningContext_` reads as the copy of a
  * list; of a variable bound to the running execution context, it is the copy
  * of a context, which the runtime makes.
  */
object ContextCopies {
  def apply(body: Step): Step =
    var contexts = Set[String]()
    new LangUnitWalker {
      override def walk(step: Step): Unit = step match
        case LetStep(x, ReferenceExpression(RunningExecutionContext())) =>
          contexts += x.name
        case _ => super.walk(step)
    }.walk(body)
    if (contexts.isEmpty) body
    else
      new LangWalker {
        override def walk(expr: Expression): Expression = expr match
          case CopyExpression(ref @ ReferenceExpression(x: Variable), _)
              if contexts(x.name) =>
            InvokeAbstractOperationExpression(
              Context.COPY,
              List(ref),
              HtmlTag.None,
            )
          case _ => super.walk(expr)
      }.walk(body)
}

object PauseOperation {

  /** the steps before the suspension, returning what is passed to the resumed
    * context; steps of another shape are left as they are, which the translator
    * rejects
    */
  def cut(body: Step): Step = body match
    case BlockStep(StepBlock(steps)) =>
      val (before, rest) = steps.span(!_.step.isInstanceOf[ResumeStep])
      rest match
        case (sub @ SubStep(_, ResumeStep(_, arg, _, param, inner))) :: after
            if returnsOnly(inner ++ after, param) =>
          BlockStep(StepBlock(before :+ sub.copy(step = ReturnStep(arg))))
        case _ => body
    case _ => body

  /** whether the steps do nothing but return what the context is resumed with
    */
  private def returnsOnly(steps: List[SubStep], param: Variable): Boolean =
    steps.map(_.step) match
      case init :+ ReturnStep(result) =>
        init.forall {
          case _: AssertStep | _: NoteStep => true
          case _                           => false
        } && isParam(result, param)
      case _ => false

  /** whether the steps of a pause before its suspension may throw, outside the
    * closures they create: the pause then gives its caller a throw completion
    * without suspending it
    */
  def throws(body: Step): Boolean =
    var found = false
    new LangUnitWalker {
      override def walk(step: Step): Unit = step match
        case _: ThrowStep => found = true
        case _            => super.walk(step)
      override def walk(expr: Expression): Unit = expr match
        case _: AbstractClosureExpression      => ()
        case ReturnIfAbruptExpression(_, true) => found = true
        case _                                 => super.walk(expr)
    }.walk(body)
    found

  private def isParam(expr: Expression, param: Variable): Boolean = expr match
    case ReferenceExpression(x: Variable)   => x.name == param.name
    case ReturnIfAbruptExpression(inner, _) => isParam(inner, param)
    case _                                  => false
}
