/-
  Section 4.2-4.4 of the report: the translation `⟦-⟧` from the core language
  to JavaScript, relative to the analysis result at each program point.
-/
import Minipoly.Analysis
import Minipoly.JS

namespace Minipoly

/-- `⟦e⟧` under the environment of its program point. -/
def trExpr (env : Env) : Expr → JExpr
  | .prim p => .lit p
  | .var x => .v (.val x)
  | .binop f e₁ e₂ => .binop f (trExpr env e₁) (trExpr env e₂)
  | .chk c x =>
    if ((env x).inter c.set).isEmpty then .lit (.bool false)
    else if (env x).diff c.set = .empty then .lit (.bool true)
    else .flagIn x c.set
  | .get x => .v (.val x)
  | .not e => .not (trExpr env e)
  | .and e₁ e₂ => .and (trExpr env e₁) (trExpr env e₂)
  | .or e₁ e₂ => .or (trExpr env e₁) (trExpr env e₂)

/-- `pass(x)`: an argument, with its flag first when it is not bare. -/
def passA (env : Env) : List Var → List JVar
  | [] => []
  | a :: as => (if (env a).isEmpty then [.val a] else [.flg a, .val a]) ++ passA env as

/-- `pass` on the parameters of an operation, by their declared types. -/
def passP : List (Var × Ty) → List JVar
  | [] => []
  | (x, t) :: ps => (if (tocomp t).isEmpty then [.val x] else [.flg x, .val x]) ++ passP ps

/-- `if (isTagged(x)) { x_flag = return; x = untag(x); }` -/
def untagLine (x : Var) : JStmt :=
  .ite (.isTagged (.val x))
    (.seq (.assign (.flg x) (.flagLit .ret)) (.assign (.val x) (.untag (.val x))))
    .skip

/-- `var x = f(pass(args)); var x_flag = normal;` and the untagging line, which
is present only if the type has `return`. -/
def callBody (c : CTy) (env : Env) (x : Var) (f : OpName) (args : List Var) : JStmt :=
  .seq (.call x f (passA env args))
    (.seq (.assign (.flg x) (.flagLit .normal)) (if c.r then untagLine x else .skip))

/-- `⟦x := op(args)⟧`, chosen by the completion type `c` of the callee's
declared return type. -/
def trCall (c : CTy) (env : Env) (x : Var) (f : OpName) (args : List Var) : JStmt :=
  if c.isEmpty then .call x f (passA env args)
  else if c.t then
    .tryCatch (callBody c env x f args)
      (.seq (.assign (.val x) (.v .exn)) (.assign (.flg x) (.flagLit .throw)))
  else callBody c env x f args

/-- `⟦s⟧` from the environment at its entry. -/
def trStmt (ops : Ops) : Stmt → Env → JStmt
  | .skip, _ => .skip
  | .assign x (.var y), env =>
    if (env y).isEmpty then .assign (.val x) (.v (.val y))
    else .seq (.assign (.val x) (.v (.val y))) (.assign (.flg x) (.v (.flg y)))
  | .assign x e, env => .assign (.val x) (trExpr env e)
  | .call x f args, env => trCall (retTy ops f) env x f args
  | .mk x k y, _ => .seq (.assign (.val x) (.v (.val y))) (.assign (.flg x) (.flagLit k))
  | .seq s₁ s₂, env => .seq (trStmt ops s₁ env) (trStmt ops s₂ (assem ops s₁ env))
  | .ite e s₁ s₂, env =>
    .ite (trExpr env e) (trStmt ops s₁ (refine e true env)) (trStmt ops s₂ (refine e false env))

/-- `⟦return x⟧` by the kinds `c` of `x`: the first line only if `c` has
`throw`, the second only if it has `return`. -/
def trRet (c : CTy) (x : Var) : JStmt :=
  let last : JStmt := .ret (.v (.val x))
  let s₂ : JStmt :=
    if c.r then .seq (.ite (.flagIn x (.single .ret)) (.ret (.tag (.val x))) .skip) last else last
  if c.t then .seq (.ite (.flagIn x (.single .throw)) (.throw (.v (.val x))) .skip) s₂ else s₂

/-- The initial environment `Γ₀ = [x_i ↦ α(τ_i)]`, bound left to right. -/
def bindE : List (Var × Ty) → Env → Env
  | (x, t) :: ps, env => bindE ps (upd env x (tocomp t))
  | [], env => env

/-- `⟦op⟧`: a function whose body is `⟦s⟧` followed by `⟦return x⟧`. -/
def trOp (ops : Ops) (o : Op) : JFun :=
  let env₀ := bindE o.params emptyE
  { params := passP o.params
    body := .seq (trStmt ops o.body env₀) (trRet (assem ops o.body env₀ o.res) o.res) }

/-- The translated program. -/
def trOps (ops : Ops) : OpName → Option JFun := fun f => (ops f).map (trOp ops)

end Minipoly
