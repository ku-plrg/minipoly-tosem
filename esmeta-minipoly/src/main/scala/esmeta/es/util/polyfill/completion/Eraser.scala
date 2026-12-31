package esmeta.es.util.polyfill.completion

import esmeta.error.NotSupported
import esmeta.error.NotSupported.Category.Metalanguage
import esmeta.es.util.polyfill.*
import esmeta.es.util.polyfill.access.*
import esmeta.es.util.polyfill.completion.CompletionType.*
import esmeta.es.util.polyfill.completion.rules.completion.*
import esmeta.es.util.polyfill.completion.rules.lowering.*
import esmeta.es.util.polyfill.completion.rules.structural.*
import esmeta.lang.*
import esmeta.lang.PredicateConditionOperator.*
import esmeta.spec.*
import esmeta.ty.ValueTy

// =============================================================================
// Entry Point
// =============================================================================

/** completion record erasure for a single algorithm
  *
  * Completion records are replaced by a pair of a plain value and a `x_flag`
  * variable holding its completion type, so that abrupt completions can be
  * represented by exceptions of the target language.
  */
class Eraser(
  algo: Algorithm,
  body: PolyfillStep,
  access: AccessLowering,
  calls: CallKinds,
) {
  val head = algo.head

  private val rewriter = new Rewriter(Eraser.rules, access, calls, algo.name)

  /** split each completion parameter into its flag and its value */
  def transformHead: Head = head match {
    case ao @ AbstractOperationHead(_, _, params, _) =>
      val unwrapParams = params.flatMap {
        case p @ Param(name, Type(ty), paramKind) if ty.isCompletion =>
          List(
            p.copy(name = s"${name}_flag", ty = Type(ValueTy.Top)),
            p.copy(ty = Type(ValueTy.Top)),
          )
        case x => Some(x)
      }
      ao.copy(params = unwrapParams)
    case x => x
  }

  /** rewrite the expanded body */
  def transformBody: PolyfillStep = {
    val env = TypeEnv(
      head.originalParams.map(p => p.name -> Typing.param(p.ty)).toMap,
    )
    rewriter.transformBlock(body, Config(env))
  }
}

// =============================================================================
// Utilities shared across rules
// =============================================================================

object Eraser {

  /** the rewrite rules, tried in order on each step */
  val rules: List[EraseRule] = List(
    AccessLoweringRule,
    LetStepTransform,
    SetStepTransform,
    CompletionCheckRule,
    ReturnThrowTransform,
    ReturnCompletionTransform,
    IfStepTransform,
    CompletionCheckTransform,
    BlockStepTransform,
    PerformStepTransform,
    LoopStepTransform,
    TryCatchTransform,
  )

  /** replace completion checks in a condition with checks on completion flags
    */
  /** reject a completion check that cannot be erased faithfully */
  def unsupportedCompletion(reason: String): Nothing =
    throw NotSupported(Metalanguage)(List("polyfill", reason))

  def rebaseCondition(
    cond: Condition,
    completionCondition: Map[String, Condition],
  ): Option[Condition] = cond match {
    case PredicateCondition(
          List(ReferenceExpression(Variable(targetVar, _, _, _))),
          neg,
          op,
        ) =>
      op match {
        case Abrupt | Throw | Normal | Return =>
          // a negated completion check would need the opposite flag check
          if (neg) unsupportedCompletion("NegatedCompletionCheck")
          completionCondition.get(targetVar)
        case _ => Some(cond)
      }
    case compoundCond @ CompoundCondition(left, _, right) =>
      (
        rebaseCondition(left, completionCondition),
        rebaseCondition(right, completionCondition),
      ) match {
        case (Some(newLeft), Some(newRight)) =>
          Some(compoundCond.copy(left = newLeft, right = newRight))
        // dropping one operand would change the meaning of the condition
        case _ => unsupportedCompletion("PartialCompletionCheck")
      }
    case _ => Some(cond)
  }

  /** bind `x` to the given producer, along with its completion flag
    *
    * The flag is known for a completion of one kind, and copied from a
    * completion variable. A call that may throw is guarded by a try-catch, so
    * that a thrown value is caught and recorded in the flag of `x`.
    */
  def wrap(
    config: Config,
    x: String,
    expr: PolyfillExpr,
    ctype: CompletionType,
    isDecl: Boolean,
  ): Config = {
    import PolyfillStep.*
    val flagName = s"${x}_flag"
    val catchVar = s"_${x}_err"
    val step =
      if (isDecl) Let(Variable(x), expr)
      else Assign(Variable(x), expr)
    def aux(flag: String): PolyfillStep =
      Let(Variable(flagName), PolyfillExpr.LangExpr(EnumLiteral(flag)))
    expr match {
      // a plain value
      case _ if !ctype.isCompletion => config :+ step
      // a completion of one kind: its flag is known
      case _ if ctype.single.isDefined =>
        config :+ step :+ aux(ctype.single.get.flag)
      // a copy of a completion variable: its flag is copied too
      case PolyfillExpr.LangExpr(ReferenceExpression(Variable(y, _, _, _))) =>
        config :+ step :+ Let(
          Variable(flagName),
          PolyfillExpr.LangExpr(ReferenceExpression(Variable(s"${y}_flag"))),
        )
      // a call, or a resumption
      case _ if ctype.kinds(Kind.N) =>
        val unbox =
          if (ctype.kinds(Kind.R) && !Typing.isResumption(expr))
            List(Unbox(x))
          else Nil
        val normal = List(step, aux(Kind.N.flag)) ++ unbox
        // no throw: no try-catch
        if (!ctype.kinds(Kind.T)) normal.foldLeft(config)(_ :+ _)
        else
          val catchStmts = List(
            Assign(
              Variable(x),
              PolyfillExpr.LangExpr(
                ReferenceExpression(Variable(catchVar, None)),
              ),
            ),
            aux(Kind.T.flag),
          )
          config :+ Wrapped(
            normal.toSteps,
            Variable(catchVar),
            Some(catchStmts.toSteps),
          )
      case _ => unsupportedCompletion(s"CompletionOf$ctype")
    }
  }
}

/** rule dispatcher */
class Rewriter(
  val rules: List[EraseRule],
  val access: AccessLowering,
  val calls: CallKinds = CallKinds(),
  val unit: String = "",
) {
  import PolyfillStep.*
  import PolyfillExpr.*

  /** rewrite a step and append the result to the given config */
  def transform(step: PolyfillStep, config: Config): Config =
    rules.iterator
      .flatMap(_(step, config, this))
      .nextOption()
      .getOrElse(config :+ step)

  /** a fresh variable for a slot read hoisted out of a step */
  def fresh(prefix: String = "_slot"): String =
    tempCount += 1; s"$prefix$tempCount"
  private var tempCount: Int = 0

  /** how many fresh names are taken, to take them again when a step is
    * rewritten more than once (see [[LoopStepTransform]])
    */
  def freshState: Int = tempCount
  def freshState_=(n: Int): Unit = tempCount = n

  /** rewrite a nested step in a fresh step buffer, and pack it into a block */
  def transformBlock(step: PolyfillStep, config: Config): PolyfillStep =
    transform(step, config.clear).steps.toSteps

  /** rewrite an expression, along with the completion type it produces (see
    * [[Typing.of]])
    */
  def transformExpr(
    expr: PolyfillExpr,
    config: Config,
  ): (PolyfillExpr, CompletionType) =
    // a `? f(...)` passing R on is guarded (see CompletionPath.guard)
    (rewriteExpr(expr, config), Typing.of(expr, config.env, calls))

  /** whether `expr` may return R */
  def mayReturn(expr: PolyfillExpr, env: TypeEnv): Boolean = expr match
    case calls.Call(f, _) => calls.mayReturn(f)
    case _                => false

  /** an expression with its completion erased: the value of an explicit
    * completion, a `? e` that has already propagated, and closures rewritten
    */
  private def rewriteExpr(expr: PolyfillExpr, config: Config): PolyfillExpr =
    expr match {
      case Invoke(
            "Completion" | "NormalCompletion" | "ThrowCompletion" |
            "AbruptCompletion",
            args,
            _,
          ) =>
        args.head
      case Closure(params, captured, body) =>
        Closure(params, captured, transformBlock(body, config))
      // a closure passed to an operation, as the DSL rules introduce
      case Invoke(name, args, tag) if args.exists(_.isInstanceOf[Closure]) =>
        val rewritten = args.map {
          case closure: Closure => rewriteExpr(closure, config)
          case arg              => arg
        }
        Invoke(name, rewritten, tag)
      case LangExpr(ReturnIfAbruptExpression(inner, _)) => LangExpr(inner)
      case _                                            => expr
    }
}

/** completion record erasure
  *
  * A call gives the completion kinds its callee is declared to return (see
  * [[Typing.declared]]). An operation whose declared return type admits a
  * return completion returns one tagged, and exactly the calls to it untag
  * their result.
  */
object CompletionPath {
  import PolyfillStep.*
  import PolyfillExpr.*

  def apply(
    targets: List[Algorithm],
    access: AccessLowering,
  ): List[PolyfillAlgo] = {
    val expander = Expander(targets)
    val suspends = suspending(targets)
    // an awaiting callee is inlined, not called, so it is left alone
    val declared = targets
      .filterNot(a => expander.awaiting(a.name))
      .map { a =>
        // a return completion of a delegated call reaches the caller through
        // the machine, so it needs no guard
        a.name -> (if (suspends(a.name)) Typing.declared(a.head.retTy.ty).kinds - Kind.R
                   else Typing.declared(a.head.retTy.ty).kinds)
      }
      .toMap
    val calls = CallKinds(declared, targets.map(_.name).toSet)
    val returning = declared.collect { case (f, ks) if ks(Kind.R) => f }.toSet
    // they are inlined where called
    targets.filterNot(a => expander.awaiting(a.name)).map { algo =>
      val body = guard(expander(algo), returning)
      val eraser = new Eraser(algo, body, access, calls)
      PolyfillAlgo(
        algo.name,
        eraser.transformHead,
        eraser.transformBody,
        returning(algo.name) && !CallKinds.Constructors(algo.name),
      )
    }
  }

  /** operations that reach a pause, directly or through their callees */
  private def suspending(targets: List[Algorithm]): Set[String] =
    val invoked = targets.map(a => a.name -> invokes(a.body)).toMap
    @annotation.tailrec
    def grow(found: Set[String]): Set[String] =
      val next = found ++ invoked.collect {
        case (f, names) if (names intersect found).nonEmpty => f
      }
      if (next == found) found else grow(next)
    grow(invoked.collect {
      case (f, names) if names(Suspension.MARK) => f
    }.toSet)

  /** names of the operations a step or an expression invokes */
  private def invokes(elem: LangElem): Set[String] =
    val names = scala.collection.mutable.Set[String]()
    new esmeta.lang.util.UnitWalker {
      override def walk(expr: Expression): Unit = expr match
        case InvokeAbstractOperationExpression(f, _, _) =>
          names += f; super.walk(expr)
        case _ => super.walk(expr)
    }.walk(elem)
    names.toSet

  /** guard `? f(...)` in a `Let`, `Set`, or `Perform` for a callee that may
    * give a return completion: after the call, leave with its result if it is a
    * tagged return completion; a throw completion still propagates as an
    * exception, and `Return ? f(...)` needs no guard
    */
  private def guard(body: PolyfillStep, callees: Set[String]): PolyfillStep =
    new esmeta.es.util.polyfill.util.Walker {
      private var count = 0
      private def fresh(): Variable = { count += 1; Variable(s"_ret$count") }
      private def guards(expr: PolyfillExpr): Boolean = expr match
        case LangExpr(e @ GuardedCall(f)) =>
          callees(f) && !invokes(e)(Suspension.MARK)
        case _ => false
      override def walk(step: PolyfillStep): PolyfillStep = step match
        case Let(x, e) if guards(e) =>
          Steps(List(step, ReturnGuard(x.name)))
        case Assign(x: Variable, e) if guards(e) =>
          Steps(List(step, ReturnGuard(x.name)))
        case Assign(ref, e) if guards(e) =>
          val t = fresh()
          val read = LangExpr(ReferenceExpression(t))
          Steps(List(Let(t, e), ReturnGuard(t.name), Assign(ref, read)))
        case Perform(e) if guards(e) =>
          val t = fresh()
          Steps(List(Let(t, e), ReturnGuard(t.name)))
        case Return(LangExpr(GuardedCall(f))) if callees(f) => step
        case _                                              => super.walk(step)
    }.walk(body)

  /** `? f(...)` */
  private object GuardedCall {
    def unapply(expr: Expression): Option[String] = expr match
      case ReturnIfAbruptExpression(
            InvokeAbstractOperationExpression(f, _, _),
            true,
          ) =>
        Some(f)
      case _ => None
  }
}
