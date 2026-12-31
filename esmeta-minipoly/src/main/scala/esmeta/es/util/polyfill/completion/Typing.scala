package esmeta.es.util.polyfill.completion

import esmeta.es.util.polyfill.PolyfillExpr
import esmeta.es.util.polyfill.PolyfillExpr.*
import esmeta.es.util.polyfill.completion.CompletionType.*
import esmeta.lang.*

/** completion typing that directs erasure */
object Typing {

  /** a parameter's type, by its declaration */
  def param(ty: Type): CompletionType =
    if (ty.ty.isCompletion) MayCompletion else NotCompletion

  /** the kinds a call gives, by the declared return type of its callee: a
    * normal completion, and the abrupt ones the type names
    */
  def declared(ty: esmeta.ty.Ty): CompletionType = ty match
    case v: esmeta.ty.ValueTy =>
      CompletionType(
        Set(Kind.N) ++
        Option.when(esmeta.ty.ThrowT <= v)(Kind.T) ++
        Option.when(esmeta.ty.ReturnT <= v)(Kind.R),
      )
    // not parsed: any kind, if it names a completion
    case _ => if (ty.isCompletion) MayCompletion else MayNormal

  /** the completion an expression produces */
  def of(
    expr: PolyfillExpr,
    env: TypeEnv,
    calls: CallKinds = CallKinds(),
  ): CompletionType = expr match
    case Invoke("Completion", List(arg), _) if isResumption(arg) =>
      MayCompletion
    case Invoke("Completion", List(calls.Call(f, _)), _) =>
      calls.kindsOf(f)
    case Invoke(
          "Completion",
          List(LangExpr(ReferenceExpression(x: Variable))),
          _,
        ) =>
      // a completion, or a plain value
      val ty = env(x.name)
      if (ty.isCompletion) ty else MayNormal
    case Invoke("Completion", _, _)                             => NormalOrThrow
    case Invoke("NormalCompletion", _, _)                       => MayNormal
    case Invoke("ThrowCompletion" | "AbruptCompletion", _, _)   => MayThrow
    case Invoke("ReturnCompletion", _, _)                       => MayReturn
    case LangExpr(ReferenceExpression(Variable(name, _, _, _))) => env(name)
    case _                                                      => NotCompletion

  /** whether it is a pause that a return completion may resume, or a call of a
    * closure running in the execution context of its caller, which ends as that
    * context is asked to; either gives its completion record unboxed
    */
  def isResumption(expr: PolyfillExpr): Boolean = expr match
    case esmeta.es.util.polyfill.Suspension.Pause(_, mayReturn, _) => mayReturn
    case Invoke(esmeta.es.util.polyfill.Context.CALL, _, _)        => true
    case _                                                         => false

  /** a `Let` or `Set` step */
  def bind(env: TypeEnv, x: String, ty: CompletionType): TypeEnv =
    env + (x -> ty)

  /** types where a check holds, and fails */
  def narrow(
    check: CompletionType,
    ty: CompletionType,
  ): (CompletionType, CompletionType) =
    val base = if (ty.isCompletion) ty else MayCompletion
    (base & check, base -- check)

  /** whether the type decides a check */
  def decide(check: CompletionType, ty: CompletionType): Option[Boolean] =
    if (!ty.isCompletion) None
    else if (ty.subsetOf(check)) Some(true)
    else if (!(ty & check).isCompletion) Some(false)
    else None

  /** the join of non-leaving branches */
  def merge(
    thenEnv: TypeEnv,
    thenLeaves: Boolean,
    elseEnv: TypeEnv,
    elseLeaves: Option[Boolean],
  ): TypeEnv = (thenLeaves, elseLeaves) match
    case (true, Some(false) | None) => elseEnv
    case (false, Some(true))        => thenEnv
    case _                          => thenEnv ++ elseEnv

  /** the fixpoint at a loop head */
  def loop[A](before: TypeEnv)(body: TypeEnv => (TypeEnv, A)): (TypeEnv, A) =
    val (after, result) = body(before)
    val next = before ++ after
    if (next == before) (before, result) else loop(next)(body)
}
