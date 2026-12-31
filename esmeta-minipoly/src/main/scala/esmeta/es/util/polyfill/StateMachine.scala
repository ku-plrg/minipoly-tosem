package esmeta.es.util.polyfill

import esmeta.LINE_SEP
import esmeta.error.NotSupported
import esmeta.error.NotSupported.Category.Metalanguage
import esmeta.es.util.polyfill.util.UnitWalker as PolyfillUnitWalker
import esmeta.lang.*

import scala.annotation.tailrec
import scala.collection.mutable.ListBuffer

/** lowering of steps that suspend into a resumable state machine
  *
  * The specification suspends an algorithm at a pause (see [[Suspension]]) by
  * saving its whole execution context, which JavaScript cannot express.
  * Instead, the body is cut at every pause into the numbered cases of a
  * `switch`, its locals are hoisted out of the function so that they survive
  * between calls, and a program counter `_pc` records where to resume -- the
  * recipe of regenerator (Babel) and of the hand-written `CreateArrayIterator`
  * in the runtime.
  *
  * The lowered body is a function `(_resumeType, _resumeValue)` that runs from
  * `_pc` to the next pause and returns
  *   - `{ suspended: true, value }` at a pause, `value` being the argument of
  *     the operation that pauses, or
  *   - `{ suspended: false, value, ret }` when the body returns (`ret`: a
  *     return completion); a throw propagates as a JavaScript exception.
  *     `_resumeType` is the type of the completion it was resumed with:
  *     `~normal~`, `~return~` or `~throw~`. The machine is called where the
  *     specification resumes its execution context (see [[Context]]).
  *
  * A running execution context is suspended with everything on it, so an
  * operation that calls one that suspends is suspended with it. Such an
  * operation is lowered too (see [[StateMachine.suspending]]): it returns its
  * machine instead of a result, and its caller runs that machine, pausing
  * whenever it pauses.
  *
  * Only a statement that suspends is cut. Any other statement is compiled by
  * the translator unchanged and copied into the current case; the translator
  * only switches its declarations to assignments of the hoisted locals and
  * wraps its returns in the record above (see [[Builder.inMachine]]).
  */
class StateMachine(translator: Translator, pb: Builder) {
  import Polyfill.*
  import PolyfillExpr.*
  import PolyfillStep.*
  import StateMachine.*

  /** a jump target; its case number is assigned once it is marked */
  private class Loc { var id: Int = -1 }

  /** the flat listing the body is cut into, before it is split into cases */
  private sealed trait Item
  private case class Code(stmt: Stmt) extends Item
  private case class Mark(loc: Loc) extends Item
  private case class Jump(loc: Loc) extends Item
  private case class JumpIf(cond: String, loc: Loc) extends Item
  private case class Pause(value: String, resume: Loc) extends Item

  /** a pause of the machine of a call, taken when its record `result` is
    * suspended: that record is returned as is, being the same `{ suspended:
    * true, value }` this machine would build; otherwise control goes on here
    */
  private case class PauseIf(result: String, resume: Loc) extends Item

  /** the run of the machine `sub` of a call whose completion is captured: `try
    * { result = sub(..); pause if it suspends; ended } catch { caught }`. The
    * try may hold the pause because control only enters it at its start: every
    * resumption calls `sub` again inside a fresh try, so a throw of the machine
    * is caught whichever resumption it happens in.
    */
  private case class GuardedRun(
    run: String,
    result: String,
    resume: Loc,
    ended: String,
    caught: String,
  ) extends Item

  /** a statement whose throw is caught: `caught` runs, then control goes on at
    * `loc`
    */
  private case class Guarded(stmt: String, caught: String, loc: Loc)
    extends Item

  private val listing = ListBuffer[Item]()
  private val hoisted = ListBuffer[String]()

  /** lower a body; the result is a JavaScript expression evaluating to the
    * machine
    *
    * The steps of an algorithm run as the function they are the body of, so
    * their machine is an arrow function: `this`, `arguments` and `_self` stay
    * that function's. A closure is its own function.
    */
  def lower(
    params: List[Variable],
    body: PolyfillStep,
    isAlgorithm: Boolean = false,
  ): String =
    if (params.nonEmpty)
      unsupported(body, "a suspending closure with parameters")
    hoistDeclared(body)
    val outer = pb.inMachine
    pb.inMachine = true
    mark(loc())
    explode(body)
    if (!isTerminal(body))
      code("return { suspended: false, value: undefined };")
    pb.inMachine = outer
    val machine = BlockStmt(
      List(WhileStmt("true", BlockStmt(List(SwitchStmt(PC, assemble()))))),
    )
    val locals =
      if (hoisted.isEmpty) "" else s"var ${hoisted.mkString(", ")};" + LINE_SEP
    "(() => {" + LINE_SEP +
    s"var $PC = 0;" + LINE_SEP +
    locals +
    (if (isAlgorithm) s"return ($RESUME_TYPE, $RESUME_VALUE) => $machine;})()"
     else
       s"var _self = function ($RESUME_TYPE, $RESUME_VALUE) $machine; return _self;})()")

  // ---------------------------------------------------------------------------
  // Cutting the body into the listing
  // ---------------------------------------------------------------------------

  private def explode(step: PolyfillStep): Unit = step match {
    case _ if !suspends(step) =>
      emit(Code(pb.newScope(translator.compile(pb, step))))
    case Steps(steps) => steps.foreach(explode)
    // the head of a conditional or loop (its condition, list or bounds) is
    // compiled as it is, so a pause there cannot be cut
    case Branch(cond, _, _, config)
        if suspends(Branch(cond, Steps(Nil), None, config)) =>
      unsupported(step, "a pause in an unsupported position")
    case Loop(header, _) if suspends(Loop(header, Steps(Nil))) =>
      unsupported(step, "a pause in an unsupported position")
    case Branch(cond, thenStep, elseStep, _) =>
      val after = loc()
      elseStep match
        case None =>
          jumpIfNot(translator.compile(pb, cond), after)
          explode(thenStep)
        case Some(elseStep) =>
          val elseLoc = loc()
          jumpIfNot(translator.compile(pb, cond), elseLoc)
          explode(thenStep)
          jump(after)
          mark(elseLoc)
          explode(elseStep)
      mark(after)
    case Loop(RepeatStep(cond, _), body) =>
      import RepeatStep.LoopCondition.*
      val head = loc()
      val after = loc()
      mark(head)
      cond match
        case NoCondition => ()
        case While(cond) => jumpIfNot(translator.compile(pb, cond), after)
        case Until(cond) => jumpIf(translator.compile(pb, cond), after)
      explode(body)
      jump(head)
      mark(after)
    case Loop(ForEachStep(_, elem, expr, _, _), body) =>
      val list = translator.compile(pb, expr)
      val index = hoist(pb.newTId)
      val element = hoist(translator.compile(elem))
      val head = loc()
      val after = loc()
      code(s"$index = 0;")
      mark(head)
      jumpIfNot(s"$index < $list.length", after)
      code(s"$element = $list[$index];")
      explode(body)
      code(s"$index++;")
      jump(head)
      mark(after)
    case Loop(
          ForEachIntegerStep(x, low, lowInc, high, highInc, asc, _),
          body,
        ) =>
      val v = hoist(translator.compile(x))
      val head = loc()
      val after = loc()
      val init = translator.compile(pb, low) +
        (if (lowInc) "" else if (asc) " + 1" else " - 1")
      val cmp = (asc, highInc) match
        case (true, true)   => "<="
        case (true, false)  => "<"
        case (false, true)  => ">="
        case (false, false) => ">"
      code(s"$v = $init;")
      mark(head)
      jumpIfNot(s"$v $cmp ${translator.compile(pb, high)}", after)
      explode(body)
      code(if (asc) s"$v++;" else s"$v--;")
      jump(head)
      mark(after)
    // a pause p whose completion is captured, `Let x be Completion(p)`: the
    // machine cannot resume inside the try-catch completion erasure guards it
    // with, so the type of x is read off the machine's parameters instead
    case Suspending(dest, Some(flag), Suspension.Pause(name, _, v)) =>
      pause(name, v)
      deliver(dest, RESUME_VALUE)
      // the flag is the type the machine is resumed with, an enum value
      code(s"${translator.compile(flag)} = $RESUME_TYPE;")
    // a pause p under `?`: an abrupt resumption leaves the body
    case Suspending(dest, None, Suspension.Pause(name, mayReturn, v)) =>
      pause(name, v)
      propagateAbrupt(mayReturn)
      deliver(dest, RESUME_VALUE)
    // a call f of an operation that suspends, under `?`: f returns its
    // machine, which runs here; its pauses are pauses of this body, and what
    // this body is resumed with is what f is resumed with
    case Suspending(dest, None, Delegated(call)) =>
      val sub = hoist(SUB)
      val result = hoist(SUB_RESULT)
      val again = loc()
      code(s"$sub = ${machineOf(call)};")
      code(s"$RESUME_TYPE = ${typeOf("normal")}; $RESUME_VALUE = undefined;")
      mark(again)
      code(s"$result = $sub($RESUME_TYPE, $RESUME_VALUE);")
      // when the machine ends, control goes on in the same case: nothing
      // else enters here, so no new case starts
      emit(PauseIf(result, again))
      dest match
        // the completion of f is the completion of this body
        case Dest.Leave => code(s"return $result;")
        // a return completion leaves the body, as `?` would
        case _ =>
          code(s"if ($result.ret) return $result;")
          deliver(dest, s"$result.value")
    // a call f that suspends whose completion is captured, `Let x be
    // Completion(f)`: the machine of f runs here as above, and how it ends is
    // the completion: a throw of the machine, or the record it returns
    case Suspending(Dest.Bind(x), Some(flag), Delegated(call)) =>
      val sub = hoist(SUB)
      val result = hoist(SUB_RESULT)
      val again = loc()
      val dest = translator.compile(x)
      val kind = translator.compile(flag)
      code(s"$sub = ${machineOf(call)};")
      code(s"$RESUME_TYPE = ${typeOf("normal")}; $RESUME_VALUE = undefined;")
      mark(again)
      // the try-catch of completion erasure stays whole, around the run of
      // the machine and the recording of its result, so no case starts after
      // it (see GuardedRun)
      emit(
        GuardedRun(
          s"$result = $sub($RESUME_TYPE, $RESUME_VALUE);",
          result,
          again,
          s"$dest = $result.value; " +
          s"$kind = $result.ret ? ${typeOf("return")} : ${typeOf("normal")};",
          s"$dest = _e; $kind = ${typeOf("throw")};",
        ),
      )
    case other =>
      unsupported(other, "a pause in an unsupported position")
  }

  /** where the result of a step that suspends goes */
  private enum Dest:
    case Discard
    case Bind(x: Variable)
    case Leave

  /** a step that suspends: where its result goes, the flag its completion is
    * captured in (none under `?`, where an abrupt one leaves the body), and the
    * expression that suspends
    *
    * The steps a pause may stand in are those of any other expression, so none
    * is particular to an operation.
    */
  private object Suspending {
    def unapply(
      step: PolyfillStep,
    ): Option[(Dest, Option[Variable], PolyfillExpr)] = step match
      case LangStep(
            s @ (_: LetStep | _: SetStep | _: PerformStep | _: ReturnStep),
          ) =>
        unapply(PolyfillStep.lift(s))
      // as completion erasure leaves `Let x be Completion(e)`
      case Wrapped(
            Steps(
              Binding(x, expr) ::
              Let(flag, LangExpr(EnumLiteral("normal"))) ::
              Unboxing(),
            ),
            _,
            Some(
              Steps(
                List(
                  Assign(x2: Variable, _),
                  Let(flag2, LangExpr(EnumLiteral("throw"))),
                ),
              ),
            ),
          ) if x.name == x2.name && flag.name == flag2.name =>
        Some((Dest.Bind(x), Some(flag), expr))
      case Binding(x, expr) => Some((Dest.Bind(x), None, expr))
      case Perform(expr)    => Some((Dest.Discard, None, expr))
      case Return(expr)     => Some((Dest.Leave, None, expr))
      case _                => None
  }

  /** the steps after a captured call: none, or the unboxing of a return
    * completion, which a machine gives in its record instead
    */
  private object Unboxing {
    def unapply(steps: List[PolyfillStep]): Boolean = steps match
      case Nil | List(_: Unbox) => true
      case _                    => false
  }

  /** `Let x be e` or `Set x to e` */
  private object Binding {
    def unapply(step: PolyfillStep): Option[(Variable, PolyfillExpr)] =
      step match
        case Let(x, expr)              => Some((x, expr))
        case Assign(x: Variable, expr) => Some((x, expr))
        case _                         => None
  }

  /** a call of an operation that suspends, without its `?` */
  private object Delegated {
    def unapply(expr: PolyfillExpr): Option[PolyfillExpr] = expr match
      case LangExpr(ReturnIfAbruptExpression(inner, _)) =>
        unapply(LangExpr(inner))
      case LangExpr(InvokeAbstractOperationExpression(f, _, _))
          if translator.suspending(f) =>
        Some(expr)
      case Invoke(f, _, _) if translator.suspending(f) => Some(expr)
      // a closure running in the execution context of its caller
      case Invoke(Context.CALL, _, _) => Some(expr)
      case _                          => None
  }

  /** the machine a call that suspends runs: an operation returns its own, and a
    * closure that suspends is one
    */
  private def machineOf(call: PolyfillExpr): String =
    // the machine is created before it runs, outside any try: an argument
    // that suspends or throws would need a case or a guard of its own
    val args = call match
      case Invoke(_, args, _) => args
      case LangExpr(InvokeAbstractOperationExpression(_, args, _)) =>
        args.map(PolyfillExpr.lift)
      case LangExpr(ReturnIfAbruptExpression(inner, _)) =>
        inner match
          case InvokeAbstractOperationExpression(_, args, _) =>
            args.map(PolyfillExpr.lift)
          case _ => Nil
      case _ => Nil
    if (args.exists(a => suspends(Perform(a))))
      unsupported(call, "a pause in an argument of a call that suspends")
    machineOfCall(call)

  private def machineOfCall(call: PolyfillExpr): String = call match
    case Invoke(Context.CALL, List(closure), _) =>
      translator.compile(pb, closure)
    case Invoke(Context.CALL, _, _) =>
      unsupported(call, "a suspending closure with parameters")
    case _ => translator.compile(pb, call)

  private def suspends(step: PolyfillStep): Boolean =
    StateMachine.suspends(step, translator.suspending)

  /** suspend with the given value and resume right after */
  private def pause(name: String, value: PolyfillExpr): Unit =
    val resume = loc()
    val paused = translator.pauseValue(pb, name, value)
    if (translator.throwingPauses(name))
      // the steps of the pause before its suspension throw: the pause gives
      // a throw completion without suspending, as if resumed with it
      val x = hoist(PAUSED)
      emit(
        Guarded(
          s"$x = $paused;",
          s"$RESUME_TYPE = ${typeOf("throw")}; $RESUME_VALUE = _e;",
          resume,
        ),
      )
      emit(Pause(x, resume))
    else emit(Pause(paused, resume))
    mark(resume)

  /** hand the result of a step that suspends to where it goes */
  private def deliver(dest: Dest, value: String): Unit = dest match
    case Dest.Discard => ()
    case Dest.Bind(x) => code(s"${translator.compile(x)} = $value;")
    case Dest.Leave   => code(s"return { suspended: false, value: $value };")

  /** leave the body if it was resumed abruptly, as `?` would; only some pauses
    * may be resumed by a return completion
    */
  private def propagateAbrupt(mayReturn: Boolean): Unit =
    code(s"if ($RESUME_TYPE === ${typeOf("throw")}) throw $RESUME_VALUE;")
    if (mayReturn)
      code(
        s"if ($RESUME_TYPE === ${typeOf("return")}) return { suspended: false, value: $RESUME_VALUE, ret: true };",
      )

  /** the type of a completion record, an enum value */
  private def typeOf(name: String): String = pb.use(Dep.Enum(name))

  private def loc(): Loc = new Loc
  private def emit(item: Item): Unit = listing += item
  private def code(js: String): Unit = emit(Code(NormalStmt(js)))
  private def mark(loc: Loc): Unit = emit(Mark(loc))
  private def jump(loc: Loc): Unit = emit(Jump(loc))
  private def jumpIf(cond: String, loc: Loc): Unit = emit(JumpIf(cond, loc))
  private def jumpIfNot(cond: String, loc: Loc): Unit =
    jumpIf(s"!($cond)", loc)

  // ---------------------------------------------------------------------------
  // Hoisting
  // ---------------------------------------------------------------------------

  /** declare a local outside the machine so it survives between calls */
  private def hoist(name: String): String =
    if (!hoisted.contains(name)) hoisted += name
    name

  /** hoist every local the body declares, leaving nested closures alone since
    * their locals are their own
    */
  private def hoistDeclared(body: PolyfillStep): Unit =
    new PolyfillUnitWalker {
      override def walk(step: PolyfillStep): Unit = step match
        case Let(x, expr) => hoist(translator.compile(x)); walk(expr)
        case _            => super.walk(step)
      override def walk(step: Step): Unit = step match
        case LetStep(x, expr) => hoist(translator.compile(x)); walk(expr)
        case s: ForEachStep =>
          hoist(translator.compile(s.variable)); super.walk(s)
        case s: ForEachIntegerStep =>
          hoist(translator.compile(s.variable)); super.walk(s)
        case _ => super.walk(step)
      override def walk(expr: PolyfillExpr): Unit = expr match
        case _: Closure => ()
        case _          => super.walk(expr)
      override def walk(expr: Expression): Unit = expr match
        case _: AbstractClosureExpression => ()
        case _                            => super.walk(expr)
    }.walk(body)

  // ---------------------------------------------------------------------------
  // Assembling the cases
  // ---------------------------------------------------------------------------

  /** number the marked targets in listing order and split the listing into
    * cases at each of them
    */
  private def assemble(): List[CaseStmt] =
    var next = 0
    listing.foreach {
      case Mark(loc) if loc.id < 0 => loc.id = next; next += 1
      case _                       => ()
    }
    def target(loc: Loc): Int =
      assert(loc.id >= 0, "jump to a location that is never marked")
      loc.id
    val cases = ListBuffer[CaseStmt]()
    var label: Option[String] = None
    var body = ListBuffer[Stmt]()
    def flush(): Unit =
      if (label.nonEmpty || body.nonEmpty)
        cases += CaseStmt(label, BlockStmt(body.toList))
    listing.foreach {
      case Mark(loc) =>
        flush()
        label = Some(loc.id.toString)
        body = ListBuffer()
      case Code(stmt) => body ++= stmt.toList
      case Jump(loc)  => body += NormalStmt(s"$PC = ${target(loc)}; continue;")
      case JumpIf(cond, loc) =>
        body += NormalStmt(s"if ($cond) { $PC = ${target(loc)}; continue; }")
      case Guarded(stmt, caught, loc) =>
        body += NormalStmt(
          s"try { $stmt } catch (_e) { $caught $PC = ${target(loc)}; continue; }",
        )
      case Pause(value, resume) =>
        body += NormalStmt(s"$PC = ${target(resume)};")
        body += NormalStmt(s"return { suspended: true, value: $value };")
      case GuardedRun(run, result, resume, ended, caught) =>
        body += NormalStmt(
          s"try { $run " +
          s"if ($result.suspended) { $PC = ${target(resume)}; " +
          s"return $result; } " +
          s"$ended } catch (_e) { $caught }",
        )
      case PauseIf(result, resume) =>
        body += NormalStmt(
          s"if ($result.suspended) { $PC = ${target(resume)}; " +
          s"return $result; }",
        )
    }
    flush()
    // an unknown program counter is a bug in this lowering, never a spec state
    cases += CaseStmt(
      None,
      BlockStmt(
        List(
          NormalStmt(
            s"throw new Error(\"minipoly: unreachable state \" + $PC);",
          ),
        ),
      ),
    )
    cases.toList
}

object StateMachine {
  import PolyfillExpr.*
  import PolyfillStep.*

  val PC = "_pc"
  val RESUME_TYPE = "_resumeType"
  val RESUME_VALUE = "_resumeValue"

  /** the machine of a callee that suspends, and what its last call returned */
  val SUB = "_sub"
  val SUB_RESULT = "_subResult"

  /** what the steps of a pause before its suspension give */
  val PAUSED = "_paused"

  /** whether a body suspends, so that it must become a machine: it contains a
    * pause, or a call of one of the given operations, which suspend
    *
    * A pause inside a nested closure belongs to that closure's own frame, so
    * nested closures are not entered.
    */
  def suspends(body: PolyfillStep, callees: Set[String] = Set()): Boolean = {
    var found = false
    new PolyfillUnitWalker {
      override def walk(expr: PolyfillExpr): Unit = expr match
        case _: Closure                    => ()
        case Suspension.Pause(_, _, _)     => found = true
        case Invoke(Context.CALL, _, _)    => found = true
        case Invoke(f, _, _) if callees(f) => found = true
        case _                             => super.walk(expr)
      override def walk(expr: Expression): Unit = expr match
        case _: AbstractClosureExpression  => ()
        case Suspension.PauseCall(_, _, _) => found = true
        case InvokeAbstractOperationExpression(f, _, _) if callees(f) =>
          found = true
        case _ => super.walk(expr)
    }.walk(body)
    found
  }

  /** the algorithms that suspend: those whose body contains a pause, and, since
    * a pause suspends the running execution context with all the operations
    * running in it, those that call one that suspends
    */
  def suspending(algos: List[PolyfillAlgo]): Set[String] =
    @tailrec def aux(known: Set[String]): Set[String] =
      val next = algos.filter(a => suspends(a.body, known)).map(_.name).toSet
      if (next == known) known else aux(next)
    aux(Set())

  private def unsupported(elem: Any, details: Any*): Nothing =
    def nameOf(x: Any): String = x match
      case s: String  => s
      case p: Product => p.productPrefix
      case _          => x.getClass.getSimpleName

    throw NotSupported(Metalanguage)(
      "polyfill" :: (elem +: details).map(nameOf).toList,
    )
}
