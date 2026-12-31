package esmeta.es.util.polyfill.completion

import esmeta.es.util.polyfill.{PolyfillExpr, PolyfillStep}
import esmeta.es.util.polyfill.completion.CompletionType.*
import esmeta.lang.Step

/** a completion kind: normal, throw, return */
enum Kind(val flag: String) {
  case N extends Kind("normal")
  case T extends Kind("throw")
  case R extends Kind("return")
}

/** kinds a variable may hold; empty: plain */
case class CompletionType(kinds: Set[Kind]) {
  def join(that: CompletionType): CompletionType =
    CompletionType(kinds ++ that.kinds)

  /** whether it holds a completion */
  def isCompletion: Boolean = kinds.nonEmpty

  def &(that: CompletionType): CompletionType =
    CompletionType(kinds & that.kinds)
  def --(that: CompletionType): CompletionType =
    CompletionType(kinds -- that.kinds)
  def subsetOf(that: CompletionType): Boolean = kinds.subsetOf(that.kinds)

  /** the only kind, if there is one */
  def single: Option[Kind] = if (kinds.size == 1) kinds.headOption else None

  override def toString: String =
    if (kinds.isEmpty) "plain"
    else kinds.toList.sortBy(_.ordinal).mkString("{", ",", "}")
}
object CompletionType {
  import Kind.*
  def apply(kinds: Kind*): CompletionType = CompletionType(kinds.toSet)

  val NotCompletion: CompletionType = CompletionType()
  val MayNormal: CompletionType = CompletionType(N)
  val MayThrow: CompletionType = CompletionType(T)
  val MayReturn: CompletionType = CompletionType(R)

  /** a call returns or throws */
  val NormalOrThrow: CompletionType = CompletionType(N, T)

  /** what `is an abrupt completion` holds for */
  val MayAbrupt: CompletionType = CompletionType(T, R)
  val MayCompletion: CompletionType = CompletionType(N, T, R)

}

/** completion types of variables */
case class TypeEnv(map: Map[String, CompletionType] = Map.empty) {
  def +(pair: (String, CompletionType)): TypeEnv = copy(map = map + pair)
  def apply(name: String): CompletionType = map.getOrElse(name, NotCompletion)

  def ++(that: TypeEnv): TypeEnv = TypeEnv(
    (this.map.keySet ++ that.map.keySet).toList.map { key =>
      key -> (this(key) `join` that(key))
    }.toMap,
  )
}

case class Config(
  env: TypeEnv = TypeEnv(),
  steps: Vector[PolyfillStep] = Vector.empty,
) {
  def clear: Config = copy(steps = Vector.empty)
  def apply(env: TypeEnv): Config = copy(env = env)
  def apply(name: String): CompletionType = env(name)
  def +(pair: (String, CompletionType)): Config = copy(env = env + pair)
  def :+(step: Step): Config = this :+ PolyfillStep.LangStep(step)
  def :+(step: PolyfillStep): Config = copy(steps = steps :+ unwrap(step))
  def unwrap(step: PolyfillStep): PolyfillStep =
    ValueAccessUnwrapper(env).walk(step)
}

trait EraseRule {
  def apply(
    step: PolyfillStep,
    config: Config,
    rewriter: Rewriter,
  ): Option[Config]
}

/** what calls may give, by the declared return types of their callees (see
  * [[Typing.declared]])
  */
case class CallKinds(
  declared: Map[String, Set[Kind]] = Map.empty,
  callees: Set[String] = Set.empty,
) {

  /** kinds `f(...)` may give, at least N */
  def kindsOf(f: String): CompletionType =
    CompletionType(declared.getOrElse(f, Set()) + Kind.N)

  /** whether `f(...)` may give R */
  def mayReturn(f: String): Boolean = kindsOf(f).kinds(Kind.R)

  /** a call to a non-constructor algorithm */
  object Call {
    import PolyfillExpr.*
    def unapply(expr: PolyfillExpr): Option[(String, List[PolyfillExpr])] =
      expr match
        case Invoke(f, args, _) if isCallee(f) => Some((f, args))
        case LangExpr(esmeta.lang.InvokeAbstractOperationExpression(f, args, _))
            if isCallee(f) =>
          Some((f, args.map(PolyfillExpr.lift)))
        case _ => None
    private def isCallee(f: String): Boolean =
      callees(f) && !CallKinds.Constructors.contains(f)
  }
}
object CallKinds {

  /** completion record constructors, which are not calls */
  val Constructors: Set[String] = Set(
    "Completion",
    "NormalCompletion",
    "ThrowCompletion",
    "AbruptCompletion",
    "ReturnCompletion",
  )
}

/** `config` with `x` bound to `ty` */
def bound(config: Config, x: String, ty: CompletionType): Config =
  config(Typing.bind(config.env, x, ty))

/** `flag` holds one of `ty`'s kinds */
def flagIs(flag: String, ty: CompletionType): esmeta.lang.Condition =
  import esmeta.lang.*
  import esmeta.lang.BinaryConditionOperator.*
  val ref = ReferenceExpression(Variable(flag, None))
  (ty.single, (CompletionType.MayCompletion -- ty).single) match
    case (Some(k), _) => BinaryCondition(ref, Eq, EnumLiteral(k.flag))
    case (_, Some(k)) => BinaryCondition(ref, NEq, EnumLiteral(k.flag))
    case _ => esmeta.util.BaseUtils.raise(s"no flag condition for $ty")
