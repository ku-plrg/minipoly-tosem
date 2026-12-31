package esmeta.es.util.polyfill.completion

import esmeta.es.util.polyfill.*
import esmeta.es.util.polyfill.PolyfillStep.*
import esmeta.es.util.polyfill.util.Walker
import esmeta.lang.*
import esmeta.lang.util.{UnitWalker as LangUnitWalker, Walker as LangWalker}
import esmeta.es.util.polyfill.util.UnitWalker
import esmeta.spec.{Algorithm, BuiltinHead}

/** inline shorthands, algorithm references and awaiting tail calls, and bring
  * the steps that involve execution contexts into the shape the rest of the
  * pipeline takes
  */
class Expander(algos: List[Algorithm]) extends Walker {
  import Expander.*

  /** operations that await; only inlined */
  val awaiting: Set[String] = algos.collect {
    case a if !a.head.isInstanceOf[BuiltinHead] && awaits(a.body) => a.name
  }.toSet

  /** the expanded body */
  def apply(algo: Algorithm): PolyfillStep =
    inlined = 0
    ContextCalls(ParseNodeBranches(walk(lift(algo.body))))
  private var inlined = 0

  override def walk(step: PolyfillStep): PolyfillStep = step match {
    // `Return ? f(...)`, with f awaiting
    case Return(
          PolyfillExpr.LangExpr(
            ReturnIfAbruptExpression(
              InvokeAbstractOperationExpression(f, args, _),
              true,
            ),
          ),
        ) if awaiting(f) =>
      walk(lift(inlineTail(f, args)))
    case LangStep(InvokeShorthandStep(name, args)) =>
      algos.find(_.name == name) match
        case None => step
        case Some(shorthand) =>
          val params = shorthand.head.originalParams.map(_.name)
          val inlined = (params zip args).foldLeft(shorthand.body) {
            case (body, (param, arg)) =>
              ParameterInlineWalker(param, arg).walk(body)
          }
          // it may use other shorthands
          walk(lift(inlined))
    case Let(
          Variable(x, _, _, _),
          PolyfillExpr.LangExpr(
            XRefExpression(XRefExpressionOperator.Algo, id),
          ),
        ) =>
      algos.find(_.name.endsWith(id)) match
        case None => step
        case Some(func) =>
          val params = func.head.originalParams
          val closure = PolyfillExpr.Closure(
            params.map(it => Variable(it.name, Some("xref_inlined"))),
            Nil,
            walk(lift(func.body)),
          )
          Let(Variable(x), closure)
    case _ => super.walk(step)
  }

  /** `Return ? f(args)` as f's body */
  private def inlineTail(f: String, args: List[Expression]): Step =
    val callee = algos.find(_.name == f).get
    if (!args.forall(_.isInstanceOf[ReferenceExpression]))
      Eraser.unsupportedCompletion(s"AwaitingCallWithExpressionArgument:$f")
    inlined += 1
    val suffix = s"_${f}$inlined"
    val params = callee.head.originalParams.map(_.name)
    val locals = declared(callee.body) -- params
    val renamed = new LangWalker {
      override def walk(x: Variable): Variable =
        if (locals(x.name)) x.copy(name = x.name + suffix) else x
    }.walk(callee.body)
    val substituted = (params zip args).foldLeft(renamed) {
      case (body, (param, arg)) => ParameterInlineWalker(param, arg).walk(body)
    }
    // the call's `?` on each of its returns
    new LangWalker {
      override def walk(step: Step): Step = step match
        case ReturnStep(ReturnIfAbruptExpression(_, true)) => step
        case ReturnStep(e) => ReturnStep(ReturnIfAbruptExpression(e, true))
        case _             => super.walk(step)
    }.walk(substituted)
}

object Expander {

  /** whether a body awaits */
  def awaits(body: Step): Boolean =
    var found = false
    new LangUnitWalker {
      override def walk(expr: Expression): Unit = expr match
        case InvokeAbstractOperationExpression("Await", _, _) => found = true
        case _ => super.walk(expr)
    }.walk(body)
    found

  /** variables a body declares */
  def declared(body: Step): Set[String] =
    val names = scala.collection.mutable.Set[String]()
    new LangUnitWalker {
      override def walk(step: Step): Unit =
        step match
          case LetStep(x, _)  => names += x.name
          case s: ForEachStep => names += s.variable.name
          case _              =>
        super.walk(step)
    }.walk(body)
    names.toSet

  /** operations a body calls */
  def calls(body: PolyfillStep): Set[String] =
    val names = scala.collection.mutable.Set[String]()
    new esmeta.es.util.polyfill.util.UnitWalker {
      override def walk(expr: PolyfillExpr): Unit =
        expr match
          case PolyfillExpr.Invoke(f, _, _) => names += f
          case _                            =>
        super.walk(expr)
      override def walk(expr: Expression): Unit =
        expr match
          case InvokeAbstractOperationExpression(f, _, _) => names += f
          case _                                          =>
        super.walk(expr)
    }.walk(body)
    names.toSet
}

/** substitute an argument for a parameter */
class ParameterInlineWalker(
  paramName: String,
  replaceWith: Expression,
) extends LangWalker {
  override def walk(expr: Expression): Expression = expr match {
    case ReferenceExpression(ref) =>
      ref match {
        case Variable(name, None, _, _) =>
          if (name == paramName) replaceWith else expr
        case x => ReferenceExpression(walk(x))
      }
    case _ => super.walk(expr)
  }
  override def walk(ref: Reference): Reference = ref match {
    case Variable(name, _, _, _) =>
      if (name == paramName) {
        replaceWith.asInstanceOf[ReferenceExpression].ref
      } else ref
    case x => super.walk(x)
  }
}

/** drop the branches taken only for a Parse Node
  *
  * An operation shared with the evaluation of ECMAScript code tells the two
  * apart by `If _body_ is a Parse Node, ...`. A polyfill holds no Parse Node,
  * so the test is false and only the other branch is kept.
  */
object ParseNodeBranches extends Walker {
  def apply(step: PolyfillStep): PolyfillStep = walk(step)

  override def walk(step: PolyfillStep): PolyfillStep = step match
    case Branch(TypeCheckCondition(_, neg, tys), thenStep, elseStep, _)
        if tys.nonEmpty && tys.forall(isParseNode) =>
      if (neg) walk(thenStep) else elseStep.fold(Steps(Nil))(walk)
    case _ => super.walk(step)

  private def isParseNode(ty: Type): Boolean = ty.ty match
    case vt: esmeta.ty.ValueTy => !vt.isBottom && vt <= esmeta.ty.AstT
    case _                     => ty.name.contains("Parse Node")
}

/** mark the closure calls that run in the execution context of their caller
  *
  * `Set the code evaluation state of _ctx_ such that when evaluation is resumed
  * for that execution context, _closure_ will be called` makes the closure the
  * body of the context: whatever it calls runs in that context and may suspend
  * it, and a closure it calls is known only where it is passed. Such a call
  * becomes the pipeline operation [[Context.CALL]], which the completion typing
  * takes as ending the way the context is asked to, and the translator as a
  * call that may suspend.
  */
object ContextCalls extends Walker {
  def apply(step: PolyfillStep): PolyfillStep =
    val bodies = contextBodies(step)
    if (bodies.isEmpty) step else Marker(bodies).walk(step)

  /** the closure variables installed as the code of an execution context */
  private def contextBodies(step: PolyfillStep): Set[String] =
    var names = Set[String]()
    new UnitWalker {
      override def walk(step: Step): Unit = step match
        case SetEvaluationStateStep(_, func, _) => names += func.name
        case _                                  => super.walk(step)
    }.walk(step)
    names

  private class Marker(bodies: Set[String]) extends Walker {
    override def walk(step: PolyfillStep): PolyfillStep = step match
      case Let(x, PolyfillExpr.Closure(params, captured, body))
          if bodies(x.name) =>
        Let(x, PolyfillExpr.Closure(params, captured, InBody.walk(body)))
      case _ => super.walk(step)
  }

  private object InBody extends Walker {
    override def walk(expr: PolyfillExpr): PolyfillExpr = expr match
      case PolyfillExpr.LangExpr(InvokeAbstractClosureExpression(f, args)) =>
        PolyfillExpr.Invoke(
          Context.CALL,
          PolyfillExpr.LangExpr(ReferenceExpression(f)) ::
          args.map(PolyfillExpr.lift),
          HtmlTag.None,
        )
      // a nested closure is called on its own
      case closure: PolyfillExpr.Closure => closure
      case _                             => super.walk(expr)
    override def walk(expr: Expression): Expression = expr match
      case _: InvokeAbstractClosureExpression =>
        Eraser.unsupportedCompletion("ContextCallInExpression")
      case closure: AbstractClosureExpression => closure
      case _                                  => super.walk(expr)
  }
}
