package esmeta.es.util.polyfill.access

import esmeta.error.NotSupported
import esmeta.error.NotSupported.Category.Metalanguage
import esmeta.es.util.polyfill.{PolyfillExpr, PolyfillStep}
import esmeta.es.util.polyfill.util.Walker as PolyfillWalker
import esmeta.lang.*
import esmeta.spec.*
import scala.collection.mutable

/** lowers internal slot accesses and internal method calls into internal
  * operations
  *
  * The metalanguage writes record fields, internal slots and internal methods
  * alike as `_x_.[[Name]]`. Record fields stay accesses, which the translator
  * compiles to properties; internal slots and methods become calls of internal
  * operations, which keep them apart from the properties of the object:
  *
  *   - a call `_O_.[[M]](_args_)` becomes `IN__M_M(_O_, _args_)`;
  *   - a read `_O_.[[X]]` becomes `IN__SlotGet(_O_, [[X]])`;
  *   - `Set _O_.[[X]] to _v_` becomes `Perform IN__SlotSet(_O_, [[X]], _v_)`;
  *   - `_O_ has an [[X]] internal slot` becomes `IN__HasSlot(_O_, [[X]])`;
  *   - appending to or replacing in a slot list becomes a call on the list.
  *
  * The name of a slot, in these operations, in an argument (e.g. of
  * `RequireInternalSlot`) or in an internal slots list passed to a creator,
  * becomes a slot key, a variable `SLOT__X` (or `NEWSLOT__X` in a slots list,
  * which creates the slot), which the translator compiles to the name and
  * records as a dependency, for the packager to check the slot is provided.
  *
  * A slot read as the base of another reference (e.g. `_F_.[[X]].[[Value]]`)
  * cannot be a call, so it is hoisted into a fresh variable before the step.
  *
  * The completion rewriter lowers each step with `AccessLoweringRule`.
  */
class AccessLowering(spec: Spec) {
  val classifier: AccessClassifier = AccessClassifier(spec)
}

/** lowers the internal slot accesses of a step (see [[AccessLowering]])
  *
  * The nested blocks of a step are steps of their own, which the rewriter
  * lowers when it reaches them, so they are left as they are. A slot read
  * hoisted out of the step is collected in `hoisted`, to run before it.
  */
class AccessLowerer(
  access: AccessLowering,
  unit: String,
  fresh: () => String,
) extends PolyfillWalker {
  import PolyfillStep.*, PolyfillExpr.{Closure, Invoke, LangExpr}

  /** the internal operations slot accesses are lowered into */
  final val SlotGet = "IN__SlotGet"
  final val SlotSet = "IN__SlotSet"
  final val HasSlot = "IN__HasSlot"
  final val Append = "IN__Append"
  final val Replace = "IN__Replace"

  /** the prefix of the internal operation an internal method `[[M]]` is lowered
    * into, as `IN__M_M`
    */
  final val Method = "IN__M_"

  /** the prefixes of slot keys, of a slot used and of a slot created */
  final val SlotKey = "SLOT__"
  final val NewSlotKey = "NEWSLOT__"

  /** the slot reads hoisted out of the step, to run before it */
  val hoisted = mutable.ListBuffer[PolyfillStep]()

  override def walk(step: PolyfillStep): PolyfillStep = step match
    case Branch(cond, t, e, cfg) => Branch(walk(cond), t, e, cfg)
    case Loop(header, body) =>
      val lowered = Loop(walk(header), body)
      if (hoisted.nonEmpty) unsupported("in a loop header")
      lowered
    case Let(x, e) if access.classifier.slotsVars(x.name) =>
      Let(x, walk(e)) match
        case Let(x, LangExpr(e)) => Let(x, LangExpr(newKeys.walk(e)))
        case let                 => let
    case Let(x, e) => Let(x, walk(e))
    case Assign(access: Access, e) if isSlot(access) =>
      Perform(
        invoke(
          SlotSet,
          LangExpr(base(access)),
          LangExpr(key(access.name)),
          walk(e),
        ),
      )
    case Assign(ref, e) => Assign(walk(ref), walk(e))
    case Perform(e)     => Perform(walk(e))
    case Return(e)      => Return(walk(e))
    case LangStep(s)    => LangStep(walk(s))
    case _              => step

  override def walk(expr: PolyfillExpr): PolyfillExpr = expr match
    // the rewriter lowers the body of a closure as a block of its own
    case closure: Closure => closure
    case Invoke(name, args, tag) =>
      val keyed = args.zipWithIndex.map {
        case (LangExpr(e), i) => LangExpr(keyArg(name, i, walk(e)))
        case (arg, _)         => walk(arg)
      }
      Invoke(name, keyed, tag)
    case _ => super.walk(expr)

  override def walk(step: Step): Step = step match
    case LetStep(x, e) if access.classifier.slotsVars(x.name) =>
      LetStep(x, newKeys.walk(walk(e)))
    case SetStep(access: Access, e) if isSlot(access) =>
      perform(SlotSet, base(access), key(access.name), walk(e))
    case AppendStep(e, access: Access) if isSlot(access) =>
      perform(Append, slotGet(access), walk(e))
    case ReplaceStep(o, n, access: Access, _) if isSlot(access) =>
      perform(Replace, slotGet(access), walk(o), walk(n))
    case _ => super.walk(step)

  // the operands of arithmetic (e.g. `_O_.[[ArrayLength]] × _size_`) are
  // walked as calculation expressions, so slot reads and calls are lowered
  // here, where every calculation expression arrives
  override def walk(expr: CalcExpression): CalcExpression = expr match
    case ReferenceExpression(access: Access) if isSlot(access) =>
      slotGet(access)
    case InvokeMethodExpression(m, args, _)
        if m.kind == AccessKind.Field &&
        access.classifier.classify(m.name, unit, call = true) ==
        AccessClass.Method =>
      call(Method + m.name, (base(m) :: args.map(walk))*)
    case InvokeAbstractOperationExpression(name, args, tag) =>
      val keyed = args.zipWithIndex.map((e, i) => keyArg(name, i, walk(e)))
      InvokeAbstractOperationExpression(name, keyed, tag)
    case _ => super.walk(expr)

  override def walk(expr: Expression): Expression = expr match
    case closure: AbstractClosureExpression =>
      val before = hoisted.size
      val lowered = super.walk(closure)
      if (hoisted.size > before) unsupported("in an abstract closure")
      lowered
    case _ => super.walk(expr)

  override def walk(ref: Reference): Reference = ref match
    case Access(b, name, kind, form) => Access(walkBase(b), name, kind, form)
    case IndexLookup(b, index)       => IndexLookup(walkBase(b), walk(index))
    // the first element of _O_.[[Slot]]
    case PositionalElement(b, first) => PositionalElement(walkBase(b), first)
    case _                           => super.walk(ref)

  override def walk(cond: Condition): Condition = cond match
    // the condition states the class, even of a name held by a variable, as
    // in RequireInternalSlot
    case HasFieldCondition(
          ref,
          neg,
          fields,
          HasFieldConditionForm.InternalSlot,
          _,
        ) =>
      // `_O_ has [[A]] and [[B]] internal slots`, or does not have them
      val base = ReferenceExpression(walk(ref))
      val checks = fields.map { field =>
        val check = field match
          case FieldLiteral(x) => call(HasSlot, base, key(x))
          case _               => call(HasSlot, base, walk(field))
        if (neg) IsAreCondition(List(check), false, List(FalseLiteral()))
        else ExpressionCondition(check)
      }
      import CompoundConditionOperator.*
      checks.reduce(CompoundCondition(_, if (neg) Or else And, _))
    // TODO `_F_ has a [[Call]] internal method` (the InternalMethod form) is
    // still compiled to a property check; it needs an internal operation as
    // `IN__HasSlot` is for slots, e.g. `typeof` for [[Call]] and a
    // `Reflect.construct` probe for [[Construct]]
    case _ => super.walk(cond)

  private def isSlot(a: Access): Boolean =
    a.kind == AccessKind.Field &&
    access.classifier.classify(a.name, unit) == AccessClass.Slot

  private def slotGet(a: Access): InvokeAbstractOperationExpression =
    call(SlotGet, base(a), key(a.name))

  /** the key of a slot used */
  private def key(name: String): Expression =
    ReferenceExpression(Variable(SlotKey + name))

  /** an argument of the `i`-th parameter of the operation `name`, keying a slot
    * named by it, or the slots of an internal slots list it creates
    */
  private def keyArg(name: String, i: Int, arg: Expression): Expression =
    import ListExpressionForm.*
    def newKey(entry: Expression): Expression = entry match
      case FieldLiteral(x) => ReferenceExpression(Variable(NewSlotKey + x))
      case _               => entry
    arg match
      case FieldLiteral(x)
          if access.classifier.classify(x, unit) == AccessClass.Slot =>
        key(x)
      case ListExpression(form) if access.classifier.isSlotsParam(name, i) =>
        form match
          case LiteralSyntax(entries) =>
            ListExpression(LiteralSyntax(entries.map(newKey)))
          case SoleElement(entry) => ListExpression(SoleElement(newKey(entry)))
          case _                  => arg
      case _ => arg

  /** the slots of the internal slots lists in an expression, which it creates
    */
  private val newKeys = new esmeta.lang.util.Walker {
    import ListExpressionForm.*
    private def newKey(entry: Expression): Expression = entry match
      case FieldLiteral(x) => ReferenceExpression(Variable(NewSlotKey + x))
      case _               => entry
    override def walk(expr: Expression): Expression = expr match
      case ListExpression(LiteralSyntax(entries)) =>
        ListExpression(LiteralSyntax(entries.map(newKey)))
      case ListExpression(SoleElement(entry)) =>
        ListExpression(SoleElement(newKey(entry)))
      case _ => super.walk(expr)
  }

  private def base(a: Access): Expression =
    ReferenceExpression(walkBase(a.base))

  /** a base of a reference, hoisting it when it reads a slot */
  private def walkBase(b: Reference): Reference = b match
    case a: Access if isSlot(a) =>
      val x = Variable(fresh())
      hoisted += Let(x, LangExpr(slotGet(a)))
      x
    case _ => walk(b)

  /** a call of an operation in the metalanguage */
  private def call(
    name: String,
    args: Expression*,
  ): InvokeAbstractOperationExpression =
    InvokeAbstractOperationExpression(name, args.toList, HtmlTag.None)

  /** a step performing a call of an operation in the metalanguage */
  private def perform(name: String, args: Expression*): Step =
    PerformStep(call(name, args*))

  /** a call of an operation in the polyfill pipeline */
  private def invoke(name: String, args: PolyfillExpr*): PolyfillExpr =
    Invoke(name, args.toList, HtmlTag.None)

  private def unsupported(where: String): Nothing =
    throw NotSupported(Metalanguage)(List("polyfill", "AccessLowerer", where))
}
