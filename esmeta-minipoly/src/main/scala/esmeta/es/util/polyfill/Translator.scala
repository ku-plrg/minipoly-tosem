package esmeta.es.util.polyfill

import esmeta.error.NotSupported
import esmeta.error.NotSupported.Category.Metalanguage
import esmeta.lang.*
import esmeta.spec.*
import esmeta.es.util.polyfill.util.UnitWalker as PolyfillUnitWalker
import esmeta.util.BaseUtils.raise

import scala.collection.mutable
import scala.collection.mutable.{ListBuffer, Stack}

class Translator(spec: Spec) {

  import Polyfill.*

  private val IS_PRESENT = "IsPresent"
  private val SLOT_KEY = "SLOT__"
  private val NEW_SLOT_KEY = "NEWSLOT__"

  /** names a local cannot have in the generated code, which is strict mode
    * code: the reserved words of ECMA-262 (sec-keywords-and-reserved-words),
    * those reserved in strict mode code, and `arguments` and `eval`, which
    * strict mode code cannot bind
    */
  private val RESERVED_WORDS = Set(
    // format: off
    "await", "break", "case", "catch", "class", "const", "continue",
    "debugger", "default", "delete", "do", "else", "enum", "export", "extends",
    "false", "finally", "for", "function", "if", "import", "in", "instanceof",
    "new", "null", "return", "super", "switch", "this", "throw", "true", "try",
    "typeof", "var", "void", "while", "with", "yield",
    "let", "static", "implements", "interface", "package", "private",
    "protected", "public",
    "arguments", "eval",
    // format: on
  )

  /** a JavaScript string literal for `str` */
  private def jsString(str: String): String =
    val sb = StringBuilder("\"")
    for (c <- str) c match
      case '"'  => sb ++= "\\\""
      case '\\' => sb ++= "\\\\"
      case '\n' => sb ++= "\\n"
      case '\r' => sb ++= "\\r"
      case '\t' => sb ++= "\\t"
      case c if c < ' ' || c == '\u2028' || c == '\u2029' =>
        sb ++= f"\\u${c.toInt}%04x"
      case c => sb += c
    (sb += '"').toString

  private def unsupported(elem: Any, details: Any*): Nothing =
    def nameOf(x: Any): String = x match
      case s: String  => s
      case p: Product => p.productPrefix
      case _          => x.getClass.getSimpleName
    throw NotSupported(Metalanguage)(
      "polyfill" :: (elem +: details).map(nameOf).toList,
    )

  /** the algorithms that suspend (see [[StateMachine.suspending]]) */
  var suspending: Set[String] = Set()

  /** reject, instead of lowering, steps that suspend (`-gen-poly:no-sm`) */
  var noStateMachine: Boolean = false

  /** whether steps suspend, and so become a state machine */
  private def lowers(body: PolyfillStep): Boolean =
    val suspends = StateMachine.suspends(body, suspending)
    if (suspends && noStateMachine) unsupported("a suspending execution")
    suspends

  /** compile an algorithm
    *
    * The slot record of a parameter is fetched once, at the start, when the
    * algorithm accesses its slots more than once and never assigns it: a record is created with its object and
    * never replaced, so it stays the record of the parameter (see slotsOf).
    * Whether a parameter is assigned is read off the generated code, which
    * holds every assignment however the steps write it (the prelude, which
    * declares optional parameters before the record is fetched, aside). A
    * parameter that is assigned, or whose slots are accessed once, is not
    * hoisted, and the algorithm is compiled again.
    */
  def compile(algo: PolyfillAlgo): Polyfill =
    @annotation.tailrec
    def loop(hoistable: Set[String]): Polyfill =
      val (polyfill, body, uses) = compile(algo, hoistable)
      val used = uses.keySet
      val code = body.toString
      val assigned = used.filter { x =>
        val v = s"(?<![\\w$$.])${java.util.regex.Pattern.quote(x)}(?![\\w$$])"
        // x = .., x += .. (any compound), x++, x--, ++x, --x
        val write = s"$v\\s*(?:[-+*/%&|^]|\\*\\*|<<|>>>?)?=(?!=)|$v\\s*(?:\\+\\+|--)|(?:\\+\\+|--)\\s*$v"
        write.r.findFirstIn(code).nonEmpty
      }
      val once = uses.collect { case (x, 1) => x }
      if (assigned.isEmpty && once.isEmpty) polyfill
      else loop(hoistable -- assigned -- once)
    loop(algo.head.originalParams.map(p => compile(Variable(p.name))).toSet)

  private def compile(
    algo: PolyfillAlgo,
    hoistable: Set[String],
  ): (Polyfill, Stmt, Map[String, Int]) =
    val pb = Builder()
    pb.boxesReturns = algo.boxesReturns
    pb.hoistable = hoistable

    val prelude = compilePrelude(pb, algo.head, algo.body)
    val body =
      if (lowers(algo.body))
        // its steps become a machine. An operation hands the machine to its
        // caller, which runs it; a built-in function has no such caller: it is
        // an async function, which starts its machine itself and returns a
        // promise for its result
        val machine =
          StateMachine(this, pb).lower(Nil, algo.body, isAlgorithm = true)
        algo.head match
          case _: BuiltinHead => pb.newScope(startAsync(pb, machine))
          case _ => pb.newScope(pb.addStmt(NormalStmt(s"return $machine;")))
      else compileWithScope(pb, algo.body)
    // after the parameters, which the prelude may declare
    val records = BlockStmt(pb.hoisted.keys.toList.map { x =>
      val slotsOf = pb.use(Dep.Internal("SlotsOf"))
      NormalStmt(s"var ${recordOf(x)} = $slotsOf($x, true);")
    })
    val polyfill =
      Polyfill(algo.head, prelude ++ records ++ body, pb.deps, pb.usesSelf)
    (polyfill, body, pb.hoisted.toMap)

  /** the local holding the slot record of a parameter */
  private def recordOf(x: String): String = s"_slots_$x"

  /** start the machine of a built-in function that suspends
    *
    * A built-in function is called by the host, so BuiltinCallOrConstruct is
    * not translated; of its steps, those of an async function are written out
    * here around the machine, which is "the result of evaluating F":
    *
    * 3, 9. Let calleeContext be a new ExecutionContext; push it. 10.a. Let
    * promiseCapability be ! NewPromiseCapability(%Promise%). 10.b. Let
    * resultsClosure be a closure that evaluates F and, if the result is a
    * normal completion, returns ReturnCompletion(result.[[Value]]). 10.c.
    * Perform AsyncFunctionStart(promiseCapability, resultsClosure). 10.d.
    * Remove calleeContext from the execution context stack. 10.e. Return
    * promiseCapability.[[Promise]].
    */
  private def startAsync(pb: Builder, machine: String): Unit =
    val List(newCapability, start) = Context.ENTRY.map(invoke(pb, _))
    val promise =
      compile(pb, IntrinsicExpression(Intrinsic("Promise", Nil)): Expression)
    val ctx = context(pb)
    List(
      s"var _body = $machine;",
      s"$ctx.push({});",
      s"var _promiseCapability = $newCapability($promise);",
      "var _resultsClosure = function (type, value) { " +
      "var result = _body(type, value); " +
      "if (!result.suspended) result.ret = true; return result; };",
      s"$start(_promiseCapability, _resultsClosure);",
      s"$ctx.pop();",
      "return _promiseCapability[\"Promise\"];",
    ).foreach(js => pb.addStmt(NormalStmt(js)))

  /** the symbol for invoking an abstract operation
    *
    * Transformation rules introduce internal operations as abstract operations
    * named `IN__<name>`, which are internal all the same.
    */
  private def invoke(pb: Builder, name: String): String =
    val dep =
      if (name.startsWith("IN__")) Dep.Internal(name.stripPrefix("IN__"))
      else Dep.AO(name)
    pb.use(dep)

  def compilePrelude(
    pb: Builder,
    head: Head,
    body: PolyfillStep,
  ): Stmt =
    pb.newScope({
      val existenceCheckVariables = {
        var result = mutable.Set[String]()
        new PolyfillUnitWalker {
          override def walk(cond: Condition): Unit =
            import PredicateConditionOperator.*
            cond match
              case PredicateCondition(
                    ReferenceExpression(Variable(name, _, _, _)) :: Nil,
                    _,
                    Present,
                  ) =>
                result += name
              case _ =>
        }.walk(body)
        result.toSet
      }

      head.originalParams.zipWithIndex.foreach((param, index) => {
        if (existenceCheckVariables.contains(param.name))
          pb.addStmt(
            NormalStmt(
              s"var ${param.name}$IS_PRESENT = arguments.length > $index;",
            ),
          )
      })

      head.originalParams.zipWithIndex
        .foreach((param, index) => {
          if (param.kind == ParamKind.Optional)
            pb.addStmt(
              NormalStmt(
                s"var ${param.name} = arguments.length > $index ? arguments[$index] : undefined;",
              ),
            )
        })
    })

  def compileWithScope(pb: Builder, step: Step): Stmt =
    pb.newScope(compile(pb, step))

  def compileWithScope(pb: Builder, step: PolyfillStep): Stmt =
    pb.newScope(compile(pb, step))

  /** the declaration keyword of a local
    *
    * Inside a state machine the locals are hoisted out of the function (see
    * [[StateMachine]]), so a declaration is an assignment to one of them.
    */
  private def decl(pb: Builder): String = if (pb.inMachine) "" else "var "

  /** a return statement; a state machine reports a return through its record */
  private def ret(pb: Builder, value: String): String =
    if (pb.inMachine) s"return { suspended: false, value: $value };"
    else s"return $value;"

  /** compile a closure; one that suspends becomes a state machine */
  private def compileClosure(
    pb: Builder,
    params: List[Variable],
    body: PolyfillStep,
  ): String =
    // a closure binds its own `_self`, so references inside it are not the
    // enclosing function's
    pb.closureDepth += 1
    try compileClosureBody(pb, params, body)
    finally pb.closureDepth -= 1

  private def compileClosureBody(
    pb: Builder,
    params: List[Variable],
    body: PolyfillStep,
  ): String =
    if (lowers(body)) StateMachine(this, pb).lower(params, body)
    else
      // a plain closure is its own function: its returns and declarations
      // are not the machine's, even when it is created inside one
      val outer = pb.inMachine
      pb.inMachine = false
      val funcBody =
        s"(${params.map(compile).mkString(", ")}) => ${compileWithScope(pb, body)}"
      pb.inMachine = outer
      s"(() => {var _self = $funcBody; return _self;})()"

  def compile(pb: Builder, step: PolyfillStep): Unit = {
    import PolyfillStep.*
    step match {
      case LangStep(step) => compile(pb, step)
      case Steps(steps)   => steps.foreach(s => compile(pb, s))
      case Let(x, expr) =>
        pb.addStmt(
          NormalStmt(s"${decl(pb)}${compile(x)} = ${compile(pb, expr)};"),
        )
      case Assign(ref, expr) =>
        pb.addStmt(NormalStmt(s"${compile(pb, ref)} = ${compile(pb, expr)};"))
      case Perform(expr) =>
        pb.addStmt(NormalStmt(s"${compile(pb, expr)};"))
      case Return(expr) =>
        pb.addStmt(NormalStmt(ret(pb, compile(pb, expr))))
      case Rethrow(name) =>
        pb.addStmt(NormalStmt(s"throw $name;"))
      case ReturnWithKind(expr, isReturn) =>
        val value = compile(pb, expr)
        pb.addStmt(NormalStmt {
          if (pb.inMachine)
            val ret = isReturn.fold("true")(compile(pb, _))
            s"return { suspended: false, value: $value, ret: $ret };"
          // not in a closure of it
          else if (pb.boxesReturns && pb.closureDepth == 0)
            val box = pb.use(Dep.Internal("ReturnCompletion"))
            isReturn match
              case None => s"return $box($value);"
              case Some(cond) =>
                s"return (${compile(pb, cond)}) ? $box($value) : $value;"
          // unobserved: just its value
          else s"return $value;"
        })
      case Unbox(x) =>
        val box = pb.use(Dep.Internal("ReturnCompletion"))
        val ret = compile(pb, EnumLiteral("return"))
        val v = compile(Variable(x))
        val flag = compile(Variable(s"${x}_flag"))
        pb.addStmt(
          NormalStmt(
            s"if ($v instanceof $box) { $flag = $ret; $v = $v.value; }",
          ),
        )
      case ReturnPass(expr) =>
        val value = compile(pb, expr)
        // still tagged, for the caller to untag
        if (pb.boxesReturns && pb.closureDepth == 0 && !pb.inMachine)
          pb.addStmt(NormalStmt(s"return $value;"))
        else
          val box = pb.use(Dep.Internal("ReturnCompletion"))
          val t = pb.newTId
          pb.addStmt(NormalStmt(s"var $t = $value;"))
          pb.addStmt(NormalStmt {
            // reported to the runtime
            if (pb.inMachine)
              s"if ($t instanceof $box) return { suspended: false, value: $t.value, ret: true }; " +
              ret(pb, t)
            // unobserved: just its value
            else s"return ($t instanceof $box) ? $t.value : $t;"
          })
      case ReturnGuard(x) =>
        val box = pb.use(Dep.Internal("ReturnCompletion"))
        val v = compile(Variable(x))
        val leave =
          if (pb.inMachine)
            s"return { suspended: false, value: $v.value, ret: true };"
          // still tagged, for the caller to untag
          else if (pb.boxesReturns && pb.closureDepth == 0) s"return $v;"
          // unobserved: just its value
          else s"return $v.value;"
        pb.addStmt(NormalStmt(s"if ($v instanceof $box) $leave"))
      case Branch(cond, thenStep, elseStep, _) =>
        pb.addStmt(
          IfStmt(
            compile(pb, cond),
            compileWithScope(pb, thenStep),
            elseStep.map(compileWithScope(pb, _)),
          ),
        )
      case check: CompletionCheck =>
        raise(s"completion check survived the rewriting: $check")
      case Wrapped(tryBlock, catchVar, catchBlock) =>
        pb.addStmt(
          TryCatchStmt(
            compileWithScope(pb, tryBlock),
            compile(pb, catchVar),
            compileWithScope(pb, catchBlock.get),
          ),
        )
      case Loop(header, body) => compileLoop(pb, header, body)
    }
  }

  /** compile a loop, taking its shape from the lifted metalanguage header */
  private def compileLoop(
    pb: Builder,
    header: Step,
    body: PolyfillStep,
  ): Unit = header match {
    case RepeatStep(cond, _) =>
      compileRepeat(pb, cond, compileWithScope(pb, body))
    case ForEachStep(ty, elem, expr, forward, _) =>
      compileForEach(pb, elem, expr, forward, compileWithScope(pb, body))
    case ForEachIntegerStep(x, low, lowInc, high, highInc, ascending, _) =>
      pb.addStmt(
        ForEachIntStmt(
          x.name,
          compile(pb, low),
          lowInc,
          compile(pb, high),
          highInc,
          ascending,
          compileWithScope(pb, body),
        ),
      )
    case other => unsupported(other)
  }

  /** compile a repeat loop; a count is read once */
  private def compileRepeat(
    pb: Builder,
    cond: RepeatStep.LoopCondition,
    compiledBody: => Stmt,
  ): Unit =
    import RepeatStep.LoopCondition.*
    cond match
      case Times(n) =>
        val count = pb.newTId
        pb.addStmt(NormalStmt(s"var $count = ${compile(pb, n)};"))
        val i = pb.newTId
        pb.addStmt(
          ForEachIntStmt(i, "0", true, count, false, true, compiledBody),
        )
      case _ =>
        val compiledCond = cond match
          case While(cond) => compile(pb, cond)
          case Until(cond) => "!" + compile(pb, cond)
          case _           => "true"
        pb.addStmt(WhileStmt(compiledCond, compiledBody))

  /** compile a loop over the elements of a list, in list order or in reverse
    * list order
    */
  private def compileForEach(
    pb: Builder,
    elem: Variable,
    expr: Expression,
    forward: Boolean,
    compiledBody: => Stmt,
  ): Unit =
    val compiledExpr = compile(pb, expr)
    val index = pb.newTId
    val element = compile(elem)
    val end = s"${compiledExpr}.length"
    val loopHead = NormalStmt(s"${decl(pb)}$element = $compiledExpr[$index];")
    val body = loopHead ++ compiledBody
    pb.addStmt(
      if (forward) ForEachStmt(index, end, body)
      else ForEachIntStmt(index, "0", true, end, false, false, body),
    )

  /** compile the expressions of the polyfill pipeline language */
  def compile(pb: Builder, expr: PolyfillExpr): String = {
    import PolyfillExpr.*
    expr match {
      case LangExpr(expr)           => compile(pb, expr)
      case Closure(params, _, body) => compileClosure(pb, params, body)
      // resume the suspended evaluation of an execution context
      case Invoke(Context.RESUME, args, _) =>
        s"${context(pb)}.resume(${args.map(compile(pb, _)).mkString(", ")})"
      // the state machine cuts the steps at such a call; anywhere else, the
      // JavaScript function it is in cannot stop
      case Invoke(Context.COPY, List(ctx), _) =>
        s"${context(pb)}.copy(${compile(pb, ctx)})"
      case Invoke(Context.CALL, _, _) =>
        unsupported(expr, "a pause in an unsupported position")
      // a slot write, as in compile(pb, expr: Expression)
      case Invoke("IN__SlotSet", List(LangExpr(obj), slot, value), _) =>
        s"${slotsOf(pb, obj)}[${compile(pb, slot)}] = ${compile(pb, value)}"
      case Invoke(name, args, _) =>
        val compiledArgs = args.map(compile(pb, _)).mkString(", ")
        s"${invoke(pb, name)}($compiledArgs)"
    }
  }

  /** the execution contexts of the runtime (`internal/Context.js`) */
  private def context(pb: Builder): String =
    pb.use(Dep.Internal(Context.MODULE))

  /** the value a state machine stops with at a pause: its argument, which the
    * steps of the pause before its suspension take to what they pass to the
    * resumed context when they are generated (see [[PauseOperation]]); a
    * hand-written driver of the machine does them otherwise
    */
  def pauseValue(pb: Builder, name: String, arg: PolyfillExpr): String =
    s"${invoke(pb, name)}(${compile(pb, arg)})"

  /** the pauses whose steps before their suspension are generated, and those of
    * them whose steps may throw (see [[PauseOperation.throws]])
    */
  var pauses: Set[String] = Set()
  var throwingPauses: Set[String] = Set()

  def compile(
    pb: Builder,
    step: Step,
  ): Unit = step match {
    case LetStep(x, expr) =>
      pb.addStmt(
        NormalStmt(s"${decl(pb)}${compile(x)} = ${compile(pb, expr)};"),
      )
    case SetStep(x, expr) =>
      pb.addStmt(NormalStmt(s"${compile(pb, x)} = ${compile(pb, expr)};"))
    case SetAsStep(x, verb, id) => unsupported(step)
    // the closure is the code the execution context runs when it is resumed
    case SetEvaluationStateStep(base, func, args) =>
      if (args.nonEmpty) unsupported(step, "arguments")
      pb.addStmt(
        NormalStmt(
          s"${context(pb)}.setState(${compile(pb, base)}, ${compile(func)});",
        ),
      )
    case PerformStep(expr) =>
      pb.addStmt(NormalStmt(s"${compile(pb, expr)};"))
    case InvokeShorthandStep(name, args) => unsupported(step)
    case AppendStep(expr, ref) =>
      pb.addStmt(
        NormalStmt(
          s"${pb.use(Dep.Internal("Append"))}(${compile(pb, ref)}, ${compile(pb, expr)})",
        ),
      )
    case InsertStep(expr, ref) => unsupported(step)
    case PrependStep(expr, ref) =>
      pb.addStmt(
        NormalStmt(
          s"${pb.use(Dep.Internal("Prepend"))}(${compile(pb, ref)}, ${compile(pb, expr)})",
        ),
      )
    case AddStep(expr, ref) => unsupported(step)
    case ReplaceStep(oldElem, newElem, ref, _) =>
      pb.addStmt(
        NormalStmt(
          s"${pb.use(Dep.Internal("Replace"))}(${compile(pb, ref)}, ${compile(pb, oldElem)}, ${compile(pb, newElem)})",
        ),
      )
    case RemoveStep(t, p, l) =>
      t match {
        case RemoveStep.Target.First(None) =>
          pb.addStmt(NormalStmt(s"${compile(pb, l)}.shift()"))
        // the element is in the list
        case RemoveStep.Target.Element(e) =>
          val list = compile(pb, l)
          pb.addStmt(
            NormalStmt(s"$list.splice($list.indexOf(${compile(pb, e)}), 1)"),
          )
        case _ => unsupported(step, t)
      }
    case PushContextStep(ref) =>
      pb.addStmt(NormalStmt(s"${context(pb)}.push(${compile(pb, ref)});"))
    // a context that is not running is suspended: the JavaScript function
    // that pushes another context waits for it
    case SuspendStep(ref, false) => ()
    case SuspendStep(ref, true) =>
      pb.addStmt(NormalStmt(s"${context(pb)}.pop();"))
    case RemoveContextStep(ctxt, t) =>
      pb.addStmt(NormalStmt(s"${context(pb)}.pop();"))
    case AssertStep(cond) => ()
    case IfStep(cond, thenStep, elseStep, config) =>
      pb.addStmt(
        IfStmt(
          compile(pb, cond),
          compileWithScope(pb, thenStep),
          elseStep.map(compileWithScope(pb, _)),
        ),
      )
    case RepeatStep(cond, body) =>
      compileRepeat(pb, cond, compileWithScope(pb, body))
    case ForEachStep(ty, elem, expr, forward, body) =>
      compileForEach(pb, elem, expr, forward, compileWithScope(pb, body))
    case ForEachIntegerStep(x, low, lowInc, high, highInc, ascending, body) =>
      val compiledLow = compile(pb, low)
      val compiledHigh = compile(pb, high)
      val compiledBody = compileWithScope(pb, body)
      pb.addStmt(
        ForEachIntStmt(
          x.name,
          compiledLow,
          lowInc,
          compiledHigh,
          highInc,
          ascending,
          compiledBody,
        ),
      )
    case ForEachOwnPropertyKeyStep(key, obj, cond, ascending, order, body) =>
      unsupported(step)
    case ForEachParseNodeStep(x, expr, body) => unsupported(step)
    case ReturnStep(expr) =>
      pb.addStmt(NormalStmt(ret(pb, compile(pb, expr))))
    case ThrowStep(name) =>
      pb.addStmt(NormalStmt(s"throw new $name;"))
    case ResumeStep(callerCtxt, arg, genCtxt, param, steps) => unsupported(step)
    case ResumeEvaluationStep(b, aOpt, pOpt, steps)         => unsupported(step)
    case ResumeTopContextStep()                             => unsupported(step)
    case NoteStep(note)                                     => ()
    case BlockStep(StepBlock(steps)) =>
      for (substep <- steps) compile(pb, substep.step)
    case YetStep(YetExpression(slotsCheck(x, id), _)) if slotsOf(id).nonEmpty =>
      // the brand check of a built-in method, e.g. "If _O_ does not have all of
      // the internal slots of an Array Iterator Instance (<emu-xref …>), throw a
      // *TypeError* exception.": the slots come from the "Internal Slots of …"
      // table in the referenced section, and are looked up in the record of
      // the object, which it lacks altogether when it has no slots
      val slots = pb.newTId
      val record =
        s"${pb.use(Dep.Internal("SlotsOf"))}(${compile(Variable(x))})"
      val checks = slotsOf(id)
        .map(slot => s"${pb.use(Dep.Slot(slot, false))} in $slots")
        .mkString(" && ")
      pb.addStmt(NormalStmt(s"var $slots = $record;"))
      pb.addStmt(
        NormalStmt(
          s"if (!($slots !== undefined && $checks)) throw new TypeError;",
        ),
      )
    case YetStep(YetExpression(onlyOneArgument(x), _)) =>
      // "If only one argument was passed, return _to_." (Object.assign): a
      // built-in is a method, so its own `arguments` counts what was passed
      pb.addStmt(
        NormalStmt(s"if (arguments.length === 1) return ${compile(Variable(x))};"),
      )
    case YetStep(expr) => pb.addStmt(NormalStmt(compile(pb, expr)))
    case SetFieldsWithIntrinsicsStep(ref, desc) => unsupported(step)
    case PerformBlockStep(b, d)                 => unsupported(step)
    case MetaStep(name, multiline, _)           => unsupported(step)
  }

  /** a step returning early when a built-in received a single argument */
  private val onlyOneArgument =
    """If only one argument was passed, return _(\w+)_\.""".r

  /** a step checking that an object has every internal slot of a kind of
    * object, with the variable and the id of the section that lists the slots
    */
  private val slotsCheck =
    """If _(\w+)_ does not have all of the internal slots of an? [^(]*\((?:see )?<emu-xref href="#([\w-]+)"></emu-xref>\), throw a \*TypeError\* exception\.""".r

  /** the internal slots listed in the "Internal Slots of …" tables of a section
    */
  private def slotsOf(sectionId: String): List[String] = (for {
    section <- Option(spec.document.getElementById(sectionId)).toList
    tableElem <- section.select("emu-table").toArray.toList.collect {
      case e: org.jsoup.nodes.Element => e
    }
    if tableElem.attr("caption").contains("Internal Slots")
    table <- spec.tables.get(tableElem.id).toList
    cell <- table.rows.flatMap(_.headOption)
    m <- """\[\[(\w+)\]\]""".r.findFirstMatchIn(cell).toList
  } yield m.group(1)).distinct

  /** the record of the internal slots of an object, for a slot access; with
    * `orNone`, an empty record for an object without slots
    */
  private def slotsOf(
    pb: Builder,
    obj: Expression,
    orNone: Boolean = false,
  ): String = compile(pb, obj) match
    // a parameter's record, fetched at the start; it is the empty record for
    // an object without slots, which a read of a slot only meets after a
    // brand check (an assertion of the specification) and a write rejects
    // with a TypeError, as for undefined
    case x if pb.hoistable(x) =>
      pb.hoisted(x) = pb.hoisted.getOrElse(x, 0) + 1
      recordOf(x)
    case x =>
      val args = x + (if (orNone) ", true" else "")
      s"${pb.use(Dep.Internal("SlotsOf"))}($args)"

  /** a slot key, the name of a slot written in the operation (`SLOT__X`) */
  private def isSlotKey(expr: Expression): Boolean = expr match
    case ReferenceExpression(Variable(name, _, _, _)) => name.startsWith(SLOT_KEY)
    case _                                            => false

  /** compile local variable */
  def compile(x: Variable): String =
    if (RESERVED_WORDS.contains(x.name))
      s"${x.name}_var"
    else
      x.name

  /** compile references */
  def compile(pb: Builder, ref: Reference): String = ref match {
    case Variable(name, _, _, _) if name.startsWith(SLOT_KEY) =>
      pb.use(Dep.Slot(name.stripPrefix(SLOT_KEY), false))
    case Variable(name, _, _, _) if name.startsWith(NEW_SLOT_KEY) =>
      pb.use(Dep.Slot(name.stripPrefix(NEW_SLOT_KEY), true))
    case x: Variable                => compile(x)
    case Access(base, name, _, _)   => s"${compile(pb, base)}[\"$name\"]"
    case ValueOf(base)              => compile(pb, base)
    case IntrinsicField(base, intr) => unsupported(ref)
    case IndexLookup(base, index) =>
      s"${compile(pb, base)}[${compile(pb, index)}]"
    case BindingLookup(base, binding)   => unsupported(ref)
    case NonterminalLookup(base, nt)    => unsupported(ref)
    case PositionalElement(base, true)  => s"${compile(pb, base)}[0]"
    case PositionalElement(base, false) => unsupported(ref)
    case IntrinsicObject(base, expr)    => unsupported(ref)
    case RunningExecutionContext()      => s"${context(pb)}.running()"
    case SecondExecutionContext()       => unsupported(ref)
    case CurrentRealmRecord()           => pb.use(Dep.Internal("Global"))
    case ActiveFunctionObject()         => pb.useSelf
    case AgentRecord()                  => unsupported(ref)
    case MetaReference(name, _)         => unsupported(ref)
  }

  /** compile expressions */
  def compile(pb: Builder, expr: Expression): String = expr match {
    case StringConcatExpression(exprs) =>
      exprs
        .map(expr =>
          val e = compile(pb, expr)
          // todo: handle unicode escape sequences properly
          if (e.startsWith("0x")) s"String.fromCharCode($e)" else e,
        )
        .mkString("(", " + ", ")")
    case ListConcatExpression(es) =>
      s"[].concat(${es.map(compile(pb, _)).mkString(", ")})"
    case CopyExpression(expr, _) => s"${compile(pb, expr)}.slice()"
    case RecordExpression(rawName, fields, form) =>
      s"{${fields.map((fieldLit, fieldExpr) => s"\"${fieldLit.name}\": ${compile(pb, fieldExpr)}").mkString(", ")}}"
    case LengthExpression(ReferenceExpression(ref)) =>
      s"${compile(pb, ref)}.length"
    case LengthExpression(inner) => s"${compile(pb, inner)}.length"
    case StringExpression(expr)  => compile(pb, expr)
    case SubstringExpression(expr, from, to) =>
      s"${pb.use(Dep.Internal("SubString"))}(${compile(pb, expr)}, ${compile(pb, from)}, ${compile(pb, to)})"
    case TrimExpression(expr, leading, trailing) =>
      s"${pb.use(Dep.Internal("Trim"))}(${compile(pb, expr)}, $leading, $trailing)"
    case NumberOfExpression(_, _, ReferenceExpression(ref), _) =>
      s"${compile(pb, ref)}.length"
    case NumberOfExpression(_, _, inner, _) => s"${compile(pb, inner)}.length"
    case IntrinsicExpression(intr)          =>
      // an intrinsic the language gives no name to lives in the runtime
      val base =
        if (Packager.unnamedIntrinsics(intr.base))
          pb.use(Dep.Internal(intr.base))
        else intr.base
      if (intr.props.isEmpty) base
      else s"$base.${intr.props.mkString(".")}"
    case SourceTextExpression(_)         => unsupported(expr)
    case CoveredByExpression(code, rule) => unsupported(expr)
    case GetItemsExpression(_, inner: NonterminalLiteral) =>
      unsupported(expr, inner)
    case _: GetItemsExpression => unsupported(expr)
    case InvokeAbstractOperationExpression(Context.COPY, List(ctx), _) =>
      s"${context(pb)}.copy(${compile(pb, ctx)})"
    // a slot is read and written on the record of the object, under a constant
    // key, so that each access site keeps its own fixed property (a shared
    // IN__SlotGet(O, name) sees every slot name and record shape)
    case InvokeAbstractOperationExpression("IN__SlotGet", List(obj, slot), _) =>
      s"${slotsOf(pb, obj)}[${compile(pb, slot)}]"
    // whether an object has a slot, and RequireInternalSlot, tested on its
    // record under a constant key for the same reason; an object without slots
    // (or a value that is not an object) has an empty record, without the slot
    case InvokeAbstractOperationExpression("IN__HasSlot", List(obj, slot), _)
        if isSlotKey(slot) =>
      s"(${compile(pb, slot)} in ${slotsOf(pb, obj, orNone = true)})"
    case InvokeAbstractOperationExpression(
          "RequireInternalSlot",
          List(obj, slot),
          _,
        ) if isSlotKey(slot) =>
      s"(${compile(pb, slot)} in ${slotsOf(pb, obj, orNone = true)} || ${pb.use(Dep.Internal("ThrowTypeError"))}())"
    case InvokeAbstractOperationExpression(
          "IN__SlotSet",
          List(obj, slot, value),
          _,
        ) =>
      s"${slotsOf(pb, obj)}[${compile(pb, slot)}] = ${compile(pb, value)}"
    case InvokeAbstractOperationExpression(name, args, tag) =>
      s"${invoke(pb, name)}(${compile(pb, args)})"
    case InvokeNumericMethodExpression(ty, name, args) =>
      s"${pb.use(Dep.Numeric(ty, name))}(${compile(pb, args)})"
    case InvokeAbstractClosureExpression(ref, args) =>
      s"${compile(pb, ref)}(${args.map(compile(pb, _)).mkString(", ")})"
    case InvokeMethodExpression(ref, args, tag) =>
      s"${compile(pb, ref)}(${compile(pb, args)})"
    case InvokeSyntaxDirectedOperationExpression(
          base,
          name,
          args,
          prefix,
          tag,
        ) =>
      unsupported(expr)
    case ReturnIfAbruptExpression(expr, _) => compile(pb, expr)
    case ListExpression(form) =>
      import ListExpressionForm.*
      form match
        case LiteralSyntax(entries)         => s"[${compile(pb, entries)}]"
        case SoleElement(entry)             => s"[${compile(pb, entry)}]"
        case EmptyList(isNewUsed, typeDesc) => "[]"
        case IntRange(
              from,
              isFromInclusive,
              to,
              isToInclusive,
              isAscending,
            ) =>
          s"${pb.use(Dep.Internal("IntRange"))}(${compile(pb, from)}, $isFromInclusive, ${compile(pb, to)}, $isToInclusive, $isAscending)"
    case YetExpression(str, block) =>
      s"(function () { throw new Error(\"YET: ${str
        .replace("\\", "\\\\")
        .replace("\"", "\\\"")}\"); })()"
    case ReferenceExpression(ref)     => compile(pb, ref)
    case MathFuncExpression(op, args) => s"${compile(op)}(${compile(pb, args)})"
    case ConversionExpression(ConversionExpressionOperator.ToCodeUnit, e, _) =>
      s"String.fromCharCode(${compile(pb, e)})"
    case ConversionExpression(op, expr, form) => compile(pb, expr)
    case ExponentiationExpression(base, power) =>
      s"Math.pow(${compile(pb, base)}, ${compile(pb, power)})"
    case BinaryExpression(
          BinaryExpression(a, BinaryExpressionOperator.Mul, b, _),
          BinaryExpressionOperator.Mod,
          m,
          _,
        ) =>
      // "a × b modulo m" (e.g., Math.imul): the product is a mathematical
      // value, which a double loses above 2^53, so it is reduced exactly
      s"${pb.use(Dep.Internal("mulModulo"))}(${compile(pb, a)}, ${compile(pb, b)}, ${compile(pb, m)})"
    case BinaryExpression(left, op, right, _) =>
      s"(${compile(pb, left)} ${compile(op)} ${compile(pb, right)})"
    case UnaryExpression(op, expr) => s"${compile(op)}(${compile(pb, expr)})"
    case ClampExpression(target, lower, upper) =>
      s"${pb.use(Dep.Internal("clamp"))}(${compile(pb, target)}, ${compile(pb, lower)}, ${compile(pb, upper)})"
    case MathOpExpression(op, args) =>
      import MathOpExpressionOperator.*
      (op, args) match
        case (Neg, List(e))    => s"-(${compile(pb, e)})"
        case (Add, List(l, r)) => s"(${compile(pb, l)} + ${compile(pb, r)})"
        case (Mul, List(l, r)) => s"(${compile(pb, l)} * ${compile(pb, r)})"
        case (Sub, List(l, r)) => s"(${compile(pb, l)} - ${compile(pb, r)})"
        case (Pow, List(l, r)) =>
          s"Math.pow(${compile(pb, l)}, ${compile(pb, r)})"
        case _ => unsupported(expr, op)
    case BitwiseExpression(l, op, r) =>
      s"(${compile(pb, l)} ${compile(op)} ${compile(pb, r)})"
    case AbstractClosureExpression(params, captured, body) =>
      // a closure completion erasure never reached is lifted here, so that
      // both forms share one lowering
      compileClosure(pb, params, PolyfillStep.lift(body))
    case XRefExpression(
          XRefExpressionOperator.Algo | XRefExpressionOperator.Definition |
          XRefExpressionOperator.InternalMethod,
          id,
        ) =>
      val fname = spec
        .getAlgoById(id)
        .head
        .fname
        .stripPrefix("INTRINSICS.yet:")
        .replace("`", "")
        .replace(".", "")
      pb.use(Dep.AO(fname))
    case XRefExpression(XRefExpressionOperator.ParamLength, id) =>
      spec.getAlgoById(id).head.originalParams.length.toString
    case XRefExpression(kind, id)    => unsupported(expr)
    case SoleElementExpression(list) => unsupported(expr)
    case CodeUnitAtExpression(base, index) =>
      s"${compile(pb, base)}.charCodeAt(${compile(pb, index)})"
    case lit: Literal            => compile(pb, lit)
    case MetaExpression(name, _) => unsupported(expr)
  }

  /** compile iterable of expressions */
  def compile(
    pb: Builder,
    iterable: Iterable[Expression],
    sep: String = ", ",
  ): String =
    iterable.map(compile(pb, _)).mkString(sep)

  /** compile binary operators */
  def compile(op: BinaryExpressionOperator): String =
    import BinaryExpressionOperator.*
    op match {
      case Add => "+"
      case Sub => "-"
      case Mul => "*"
      case Div => "/"
      case Mod => "%"
    }

  /** compile unary operators */
  def compile(op: UnaryExpressionOperator): String = op match
    case UnaryExpressionOperator.Neg => "-"

  /** compile bitwise operations */
  def compile(op: BitwiseExpressionOperator): String = op match
    case BitwiseExpressionOperator.BAnd => "&"
    case BitwiseExpressionOperator.BOr  => "|"
    case BitwiseExpressionOperator.BXOr => "^"

  /** compile mathematical function operators */
  def compile(op: MathFuncExpressionOperator): String =
    import MathFuncExpressionOperator.*
    op match {
      case Max      => s"Math.max"
      case Min      => s"Math.min"
      case Abs      => s"Math.abs"
      case Floor    => s"Math.floor"
      case Truncate => s"Math.trunc"
      case Log10    => unsupported(op)
      case Log2     => unsupported(op)
      case Log      => unsupported(op)
    }

  def compileTypeCheck(pb: Builder, expr: String, ty: String): String =
    ty match
      case "record[object]" | "object" =>
        s"${pb.use(Dep.AO("IsObject"))}($expr)"
      case "record[symbol]" => s"typeof $expr === \"symbol\""
      case "number[int]" =>
        s"${pb.use(Dep.Internal("IsIntegralNumber"))}($expr)"
      case "record[array]" => s"${pb.use(Dep.AO("IsArray"))}($expr)"
      // ECMAScript code never passes a Private Name to a built-in
      case "record[privatename]"         => "false"
      case _ if ty.startsWith("record[") => unsupported("TypeCheck", ty)
      case _                             => s"typeof $expr === \"$ty\""

  def negateIf(neg: Boolean)(cond: String): String =
    if (neg) s"!($cond)" else s"($cond)"

  /** compile branch conditions */
  def compile(pb: Builder, cond: Condition): String = cond match {
    case ExpressionCondition(expr) => compile(pb, expr)
    case TypeCheckCondition(expr, neg, tys) =>
      val compiledExpr = compile(pb, expr)
      // a union type (e.g., "a Symbol or a String", named `Record[Symbol] |
      // String`) is checked as its components
      val tyNames = tys.flatMap(
        _.name.split('|').toList.map(Type.normalizeName(_).toLowerCase()),
      )
      if (tyNames.length == 1)
        negateIf(neg)(compileTypeCheck(pb, compiledExpr, tyNames.head))
      else
        val operand = pb.newTId
        val checks =
          tyNames.map(compileTypeCheck(pb, operand, _)).mkString("(", "||", ")")
        negateIf(neg)(
          s"(function ($operand) { return $checks; })($compiledExpr)",
        )
    case HasFieldCondition(ref, neg, field, form, opTy) =>
      negateIf(neg)(
        s"${pb.use(Dep.Internal("HasField"))}(${compile(pb, ref)}, ${compile(pb, field)})",
      )
    // an execution context holds its components as properties
    case HasComponentCondition(ref, neg, name) =>
      negateIf(neg)(s"(\"$name\" in ${compile(pb, ref)})")
    case HasBindingCondition(ref, neg, binding)    => unsupported(cond)
    case ProductionCondition(nt, lhsName, rhsName) => unsupported(cond)
    case PredicateCondition(expr, neg, op) =>
      import PredicateConditionOperator.*
      op match {
        case Finite  => negateIf(neg)(s"isFinite(${compile(pb, expr)})")
        case Present => negateIf(neg)(compile(pb, expr) + IS_PRESENT)
        // an execution context other than the running one is suspended
        case Suspended =>
          negateIf(neg)(
            s"(${compile(pb, expr)} !== ${context(pb)}.running())",
          )
        // a List
        case Empty => negateIf(neg)(s"(${compile(pb, expr)}.length === 0)")
        case _     => unsupported(cond, op)
      }
    case IsAreCondition(left, neg, right) =>
      val es = for (lexpr <- left) yield {
        val l = compile(pb, lexpr)
        val e = right
          .map {
            // The specification asks whether the value *is* NaN, whereas the
            // global isNaN coerces first and would report every non-numeric
            // string as NaN. Self-inequality holds for NaN and nothing else.
            case NumberLiteral(n) if n.isNaN => s"$l !== $l"
            case rexpr                       => s"$l === ${compile(pb, rexpr)}"
          }
          .reduce((l, r) => s"($l || $r)")
        negateIf(neg)(e)
      }
      es.reduce((l, r) => s"($l && $r)")
    case BinaryCondition(left, op, right) =>
      import BinaryConditionOperator.*
      lazy val l = compile(pb, left)
      lazy val r = compile(pb, right)
      op match {
        case Eq               => s"($l === $r)"
        case NEq              => s"($l !== $r)"
        case LessThan         => s"($l < $r)"
        case LessThanEqual    => s"($l <= $r)"
        case GreaterThan      => s"($l > $r)"
        case GreaterThanEqual => s"($l >= $r)"
        case SameCodeUnits    => unsupported(cond, op)
      }
    case InclusiveIntervalCondition(left, neg, from, to, _) =>
      val l = compile(pb, left)
      negateIf(neg)(s"$l >= ${compile(pb, from)} && $l <= ${compile(pb, to)}")
    case ContainsCondition(list, neg, ContainsConditionTarget.Expr(target)) =>
      negateIf(neg)(
        s"${pb.use(Dep.Internal("Contains"))}(${compile(pb, list)}, ${compile(pb, target)})",
      )
    case ContainsCondition(_, _, target) => unsupported(cond, target)
    case CompoundCondition(left, op, right) =>
      import CompoundConditionOperator.*
      lazy val l = compile(pb, left)
      lazy val r = compile(pb, right)
      op match
        case And   => s"($l && $r)"
        case Or    => s"($l || $r)"
        case Imply => unsupported(cond, op)
    case MetaCondition(name, _) => unsupported(cond)
  }

  def compile(pb: Builder, lit: Literal): String =
    lit match {
      case _: ThisLiteral          => "this"
      case _: ThisParseNodeLiteral => unsupported(lit)
      case _: NewTargetLiteral     => "new.target"
      // A hex literal is a bare code point where the specification compares
      // numbers, and the character it names where the specification calls it a
      // code unit -- "the code unit 0x0020 (SPACE)" means the string " ".
      case HexLiteral(hex, hasCodeUnitDescription, _, _) =>
        val value = s"0x${hex.toHexString.toUpperCase}"
        if (hasCodeUnitDescription) s"String.fromCharCode($value)" else value
      case CodeLiteral(code)                 => jsString(code)
      case ConstantLiteral(name)             => unsupported(lit)
      case GrammarSymbolLiteral(name, flags) => unsupported(lit)
      case NonterminalLiteral(ordinal, name, flags, hasArticle) =>
        unsupported(lit)
      case EnumLiteral(name)           => pb.use(Dep.Enum(name))
      case StringLiteral(str, _)       => jsString(str)
      case FieldLiteral(name)          => s"\"$name\""
      case SymbolLiteral(sym)          => pb.use(Dep.WellKnownSymbol(sym))
      case ProductionLiteral(lhs, rhs) => unsupported(lit)
      case ErrorObjectLiteral(name) =>
        name match {
          // ES2021; its "errors" property is defined by the next spec step
          case "AggregateError" => s"${pb.use(Dep.Internal(name))}()"
          case _                => s"new $name()"
        }
      case _: PositiveInfinityMathValueLiteral => "Infinity"
      case _: NegativeInfinityMathValueLiteral => "-Infinity"
      case DecimalMathValueLiteral(n)          => s"$n"
      case MathConstantLiteral(pre, name)      => unsupported(lit)
      case NumberLiteral(n) =>
        if (n == 0 && 1 / n < 0) "-0"
        else if (n.toInt == n) s"${n.toInt}"
        else s"$n"
      case BigIntLiteral(n)        => s"${n}n"
      case _: TrueLiteral          => "true"
      case _: FalseLiteral         => "false"
      case _: UndefinedLiteral     => "undefined"
      case _: NullLiteral          => "null"
      case _: UndefinedTypeLiteral => unsupported(lit)
      case _: NullTypeLiteral      => unsupported(lit)
      case _: BooleanTypeLiteral   => unsupported(lit)
      case _: StringTypeLiteral    => unsupported(lit)
      case _: SymbolTypeLiteral    => unsupported(lit)
      case _: NumberTypeLiteral    => unsupported(lit)
      case _: BigIntTypeLiteral    => unsupported(lit)
      case _: ObjectTypeLiteral    => unsupported(lit)
    }
}

/** accumulator for the JavaScript statements of one polyfill */
case class Builder() {
  import Polyfill.*

  /** create a new scope with a given procedure */
  def newScope(doit: => Unit): Stmt =
    scopes.push(ListBuffer())
    doit
    BlockStmt(scopes.pop().toList)

  /** add JS statements to the current scope */
  def addStmt(stmts: Stmt*): Unit = scopes.head ++= stmts
    .flatMap {
      case BlockStmt(is) => is
      case i             => List(i)
    }

  /** record an operation the polyfill calls, returning its symbol */
  def use(dep: Dep): String = { usedDeps += dep; dep.symbol }

  /** operations the polyfill calls, in order of first use */
  def deps: List[Dep] = usedDeps.toList

  /** get next temporal variable */
  def newTId: String = s"_x$nextTId"

  /** whether the statements being emitted belong to a state machine
    *
    * Set by [[StateMachine]] while it lowers a closure body: declarations then
    * assign hoisted locals and returns report through the machine's record.
    */
  var inMachine: Boolean = false

  /** whether returns of R are boxed */
  var boxesReturns: Boolean = false

  /** the parameters whose slot record may be fetched once, at the start */
  var hoistable: Set[String] = Set()

  /** the parameters whose slot record is fetched once, at the start, with
    * how many slot accesses use it
    */
  val hoisted: mutable.LinkedHashMap[String, Int] = mutable.LinkedHashMap()

  /** how many closures enclose the statements being emitted */
  var closureDepth: Int = 0

  /** whether the polyfill's own body refers to the active function object */
  def usesSelf: Boolean = selfUsed

  /** refer to the active function object: the innermost function binding
    * `_self`, which the packager provides for the polyfill's own body
    */
  def useSelf: String = { if (closureDepth == 0) selfUsed = true; "_self" }

  private var selfUsed: Boolean = false

  private def nextTId: Int = { val tid = tidCount; tidCount += 1; tid }

  private var tidCount: Int = 0
  private var scopes: Stack[ListBuffer[Stmt]] = Stack()
  private val usedDeps: mutable.LinkedHashSet[Dep] = mutable.LinkedHashSet()
}
