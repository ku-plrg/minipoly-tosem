package esmeta.es.util.polyfill

import esmeta.LINE_SEP
import esmeta.spec.*

/** polyfill code
  *
  * @param head
  *   the head of the algorithm this polyfill is compiled from, which tells what
  *   the polyfill is (an abstract operation or a built-in) and where it belongs
  * @param deps
  *   the operations the body calls through unresolved symbols, in order of
  *   first use, which the packager links to their implementations
  * @param usesSelf
  *   whether the body refers to the active function object (`_self`) outside of
  *   the closures it creates, so the packager must bind `_self` to the function
  *   it emits
  */
case class Polyfill(
  head: Head,
  body: Polyfill.Stmt,
  deps: List[Polyfill.Dep] = Nil,
  usesSelf: Boolean = false,
) {
  def name: String = head.fname
  def params: List[Param] = head.originalParams

  override def toString: String = headToString + " " + body.toString

  def headToString: String = {
    import esmeta.spec.ParamKind.*
    val paramStr = params
      .filter(_.kind != Optional)
      .map(param => (if (param.kind == Variadic) "..." else "") + param.name)
      .mkString(", ")
    s"($paramStr)"
  }
}

object Polyfill {

  /** an operation a polyfill calls through an unresolved symbol */
  enum Dep:
    /** an abstract operation of the specification */
    case AO(name: String)

    /** an internal operation, implemented only by the hand-written runtime */
    case Internal(name: String)

    /** a numeric method of a numeric type, e.g. `Number::lessThan` */
    case Numeric(ty: String, name: String)

    /** an enum value, e.g. `~empty~`, obtained from the hand-written runtime */
    case Enum(name: String)

    /** a well-known symbol, e.g. `%Symbol.iterator%`, obtained from the
      * hand-written runtime, which reads it off the host once
      */
    case WellKnownSymbol(name: String)

    /** an internal slot, used or created by the polyfill, which the packager
      * checks is provided; the generated code names it by its name
      */
    case Slot(name: String, created: Boolean)

    /** the symbol the generated code calls it by */
    def symbol: String = this match
      case AO(name)              => s"AO__$name"
      case Internal(name)        => s"IN__$name"
      case Numeric(ty, name)     => s"${ty}__$name"
      case Enum(name)            => s"ENUM__${name.replaceAll("\\W", "_")}"
      case WellKnownSymbol(name) => s"SYMBOL__$name"
      case Slot(name, _)         => s"\"$name\""

  sealed trait Stmt {
    override def toString: String = toString(0)

    private val TAB = "  "
    def toString(depth: Int): String = (TAB * depth) + {
      this match
        case NormalStmt(code) => code
        case IfStmt(cond, thenStmt, elseStmt) =>
          s"if ($cond)" + LINE_SEP +
          s"${thenStmt.toString(depth)}" +
          (elseStmt match {
            case None => ""
            case Some(elseStmt) =>
              (TAB * depth) + "else" + LINE_SEP + elseStmt.toString(depth)
          })
        case WhileStmt(cond, body) =>
          s"while ($cond)" +
          LINE_SEP +
          s"${body.toString(depth)}"
        case ForEachStmt(index, end, body) =>
          s"for (var $index = 0; $index < $end; $index++)" +
          LINE_SEP +
          s"${body.toString(depth)}"
        case ForEachIntStmt(index, low, lowInc, high, highInc, true, body) =>
          val init = s"var $index = $low" + (if (lowInc) "" else " + 1")
          val cond = s"$index " + (if (highInc) "<=" else "<") + high
          s"for ($init; $cond; $index++)" + LINE_SEP + s"${body.toString(depth)}"
        case ForEachIntStmt(index, low, lowInc, high, highInc, false, body) =>
          val init = s"var $index = $high" + (if (highInc) "" else " - 1")
          val cond = s"$index " + (if (lowInc) ">=" else ">") + low
          s"for ($init; $cond; $index--)" + LINE_SEP + s"${body.toString(depth)}"
        case BlockStmt(stmts) =>
          "{" + LINE_SEP + stmts
            .map(_.toString(depth + 1))
            .mkString + (TAB * depth) + "}"
        case TryCatchStmt(tryStmt, catchVar, catchStmt) =>
          "try" +
          LINE_SEP +
          tryStmt.toString(depth) +
          (TAB * depth) + s"catch($catchVar)" +
          LINE_SEP + catchStmt.toString(depth)
        case SwitchStmt(scrutinee, cases) =>
          s"switch ($scrutinee)" + LINE_SEP +
          (TAB * depth) + "{" + LINE_SEP +
          cases.map(_.toString(depth + 1)).mkString +
          (TAB * depth) + "}"
        case CaseStmt(label, body) =>
          label.fold("default:")(l => s"case $l:") + LINE_SEP +
          body.toList.map(_.toString(depth + 1)).mkString
    } + LINE_SEP

    def toList: List[Stmt] = this match {
      case BlockStmt(stmts) => stmts
      case stmt             => List(stmt)
    }

    def ++(other: Stmt): Stmt = {
      new BlockStmt(this.toList ++ other.toList)
    }
  }

  case class NormalStmt(code: String) extends Stmt

  case class IfStmt(cond: String, thenStmt: Stmt, elseStmt: Option[Stmt])
    extends Stmt

  case class WhileStmt(cond: String, body: Stmt) extends Stmt

  case class ForEachStmt(index: String, end: String, body: Stmt) extends Stmt

  case class ForEachIntStmt(
    index: String,
    low: String,
    lowInc: Boolean,
    high: String,
    highInc: Boolean,
    ascending: Boolean,
    body: Stmt,
  ) extends Stmt

  case class BlockStmt(stmts: List[Stmt]) extends Stmt

  case class TryCatchStmt(tryStmt: Stmt, catchVar: String, catchStmt: Stmt)
    extends Stmt

  case class SwitchStmt(scrutinee: String, cases: List[CaseStmt]) extends Stmt

  /** `case label:` -- or `default:` without a label -- and the statements under
    * it, which fall through to the next case
    */
  case class CaseStmt(label: Option[String], body: Stmt) extends Stmt
}
