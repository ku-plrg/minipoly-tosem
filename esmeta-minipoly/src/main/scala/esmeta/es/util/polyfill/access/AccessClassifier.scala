package esmeta.es.util.polyfill.access

import esmeta.lang.*
import esmeta.lang.util.UnitWalker as LangUnitWalker
import esmeta.spec.*
import esmeta.ty.*
import scala.collection.mutable

/** what a `[[Name]]` access denotes */
enum AccessClass:
  case Field, Slot, Method

/** classifies the `[[Name]]` accesses of the metalanguage into record fields,
  * internal slots and internal methods
  *
  * The metalanguage writes all three alike, so the class comes from what the
  * specification declares about the name: its tables, the internal slots lists
  * passed to object-creating operations, its record literals and the type
  * model. A name declared both as a slot and as a field is classified by hand
  * (see [[slotsIn]]).
  */
class AccessClassifier(spec: Spec) {
  import AccessClass.*

  /** the names in the first column of the "Internal Slots of …", "… Internal
    * Methods …" and "… Record Fields" tables
    */
  private val tables: Map[AccessClass, Set[String]] = (for {
    (id, table) <- spec.tables.toList
    caption = Option(spec.document.getElementById(id)).fold("")(
      _.attr("caption"),
    )
    cls <-
      if (caption.contains("Internal Slots")) List(Slot)
      else if (caption.contains("Internal Methods")) List(Method)
      else if (
        caption.endsWith("Fields") || caption.startsWith("Attributes of")
      )
        List(Field)
      else Nil
    cell <- (table.header :: table.rows).flatMap(_.headOption)
    m <- """\[\[(\w+)\]\]""".r.findFirstMatchIn(cell).toList // match [[X]]
  } yield cls -> m.group(1)).groupMap(_._1)(_._2).view.mapValues(_.toSet).toMap

  /** the entries of `« [[X]], … »` lists passed as internal slots lists, and
    * the fields of record literals
    */
  private val (slotLists, recordFields) =
    val slots, fields = mutable.Set[String]()
    val walker = new LangUnitWalker {
      override def walk(expr: Expression): Unit =
        expr match
          case InvokeAbstractOperationExpression(name, args, _) =>
            import ListExpressionForm.*
            for {
              case (ListExpression(form), i) <- args.zipWithIndex
              if isSlotsParam(name, i)
              case FieldLiteral(x) <- form match
                case LiteralSyntax(entries) => entries
                case SoleElement(entry)     => List(entry)
                case _                      => Nil
            } slots += x
          case RecordExpression(_, fs, _) => fields ++= fs.map(_._1.name)
          case _                          =>
        super.walk(expr)
    }
    spec.algorithms.foreach(algo => walker.walk(algo.body))
    (slots.toSet, fields.toSet)

  /** the elements of the types in the type model, and whether each type is an
    * object type
    */
  private val tyElems: List[(Boolean, TyDecl.Elem)] =
    val declMap = spec.tyModel.declMap
    for {
      decl <- spec.tyModel.decls
      elem <- decl.elems
    } yield Iterator
      .iterate(Option(decl.name))(
        _.flatMap(declMap.get).flatMap(_.parent.map(_._1)),
      )
      .takeWhile(_.isDefined)
      .contains(Some("Object")) -> elem

  val methods: Set[String] =
    tables.getOrElse(Method, Set()) ++ tyElems.collect {
      case (true, TyDecl.Elem.AbsMethod(x))       => x
      case (true, TyDecl.Elem.ConMethod(x, _, _)) => x
    }

  // `FunctionObject = Object { Call; }` declares [[Call]] as an element without
  // a type, which the parser reads as a field
  val slots: Set[String] = tables.getOrElse(Slot, Set()) ++ slotLists ++
    tyElems.collect {
      case (true, TyDecl.Elem.Field(x, _, _)) if !methods(x) => x
    }

  val fields: Set[String] = tables.getOrElse(Field, Set()) ++ recordFields ++
    tyElems.collect { case (false, TyDecl.Elem.Field(x, _, _)) => x }

  /** names declared both as a slot and as a field */
  val ambiguous: Set[String] = slots intersect fields

  /** names declared both: operations using them as slots */
  val slotsIn: Map[String, Set[String]] = Map(
    // resolve and reject element functions
    "Index" -> Set(
      "PerformPromiseAll",
      "PerformPromiseAllSettled",
      "PerformPromiseAny",
    ),
    "Done" -> Set(),
    "Realm" -> Set(),
    "Capability" -> Set(),
    // a slot of for-in iterators, a field of TypedArray With Buffer Witness
    // Records (%ArrayIteratorPrototype%.next)
    "Object" -> Set(),
  )

  /** whether the `i`-th parameter of the operation `name` takes an internal
    * slots list, e.g. `additionalInternalSlotsList` of `OrdinaryObjectCreate`
    */
  def isSlotsParam(name: String, i: Int): Boolean =
    spec.fnameMap
      .get(name)
      .exists(_.head.originalParams.lift(i).exists(_.name.contains("Slots")))

  /** the variables passed as an internal slots list: a list such a variable is
    * bound to creates its slots too, e.g. `_internalSlotsList_` of
    * `CreateIteratorFromClosure`, a list-concatenation
    */
  lazy val slotsVars: Set[String] =
    val vars = mutable.Set[String]()
    val walker = new LangUnitWalker {
      override def walk(expr: Expression): Unit =
        expr match
          case InvokeAbstractOperationExpression(name, args, _) =>
            for {
              case (ReferenceExpression(x: Variable), i) <- args.zipWithIndex
              if isSlotsParam(name, i)
            } vars += x.name
          case _ =>
        super.walk(expr)
    }
    spec.algorithms.foreach(algo => walker.walk(algo.body))
    vars.toSet

  /** the class of `[[name]]` in the operation `unit`, called or not; a name
    * declared both as a method and as a field (e.g. `[[Get]]` of objects and of
    * property descriptors) is a method only when called
    */
  def classify(
    name: String,
    unit: String = "",
    call: Boolean = false,
  ): AccessClass =
    if (methods(name) && (call || !fields(name))) Method
    else if (!slots(name)) Field
    else if (!fields(name)) Slot
    else
      slotsIn.get(name) match
        case Some(units) => if (units(unit)) Slot else Field
        case None =>
          esmeta.util.BaseUtils.raise(s"classify [[$name]] in slotsIn")
}
