/-
  Section 2 of the report: the core language and its semantics.

  The report gives the semantics as three partial functions read inductively
  ("defined exactly when a finite derivation tree establishes their value").
  Expressions are a total function into `Option`; statements and operations are
  an inductive big-step relation.
-/
namespace Minipoly

/-- Kinds of completion. -/
inductive Kind where
  | normal | throw | ret
  deriving DecidableEq, Repr

/-- Primitives (`true | false | n | ...`). -/
inductive Prim where
  | bool (b : Bool)
  | num (n : Int)
  deriving DecidableEq, Repr

/-- Values: a bare primitive or a completion `k(p)`. -/
inductive Val where
  | bare (p : Prim)
  | comp (k : Kind) (p : Prim)
  deriving DecidableEq, Repr

abbrev Var := String
abbrev OpName := String

/-- The payload of a value (Section 4.1). -/
def payload : Val → Prim
  | .bare p => p
  | .comp _ p => p

/-! ### Completion types: sets of kinds -/

/-- A completion type is a set of kinds, `P(Kind)`. -/
structure CTy where
  n : Bool
  t : Bool
  r : Bool
  deriving DecidableEq, Repr

namespace CTy

def mem (c : CTy) : Kind → Bool
  | .normal => c.n
  | .throw => c.t
  | .ret => c.r

def empty : CTy := ⟨false, false, false⟩

def single : Kind → CTy
  | .normal => ⟨true, false, false⟩
  | .throw => ⟨false, true, false⟩
  | .ret => ⟨false, false, true⟩

def union (a b : CTy) : CTy := ⟨a.n || b.n, a.t || b.t, a.r || b.r⟩
def inter (a b : CTy) : CTy := ⟨a.n && b.n, a.t && b.t, a.r && b.r⟩
def diff (a b : CTy) : CTy := ⟨a.n && !b.n, a.t && !b.t, a.r && !b.r⟩
def isEmpty (c : CTy) : Bool := !(c.n || c.t || c.r)

/-- The order: set inclusion. -/
def le (a b : CTy) : Prop := ∀ k, a.mem k = true → b.mem k = true

end CTy

/-- The four checks. -/
inductive Check where
  | normal | throw | ret | abrupt
  deriving DecidableEq, Repr

/-- `K_k`: the kinds a check tests. -/
def Check.set : Check → CTy
  | .normal => .single .normal
  | .throw => .single .throw
  | .ret => .single .ret
  | .abrupt => ⟨false, true, true⟩

/-! ### Syntax -/

inductive Expr where
  | prim (p : Prim)
  | var (x : Var)
  | binop (f : Prim → Prim → Prim) (e₁ e₂ : Expr)
  | chk (c : Check) (x : Var)
  | get (x : Var)
  | not (e : Expr)
  | and (e₁ e₂ : Expr)
  | or (e₁ e₂ : Expr)

inductive Stmt where
  | skip
  | assign (x : Var) (e : Expr)
  | call (x : Var) (f : OpName) (args : List Var)
  | mk (x : Var) (k : Kind) (y : Var)
  | seq (s₁ s₂ : Stmt)
  | ite (e : Expr) (s₁ s₂ : Stmt)

inductive Ty where
  | bool
  | num
  | comp (k : Kind) (t : Ty)
  | or (a b : Ty)

/-- An operation `op(x_i : τ_i) : τ { s; return x }`. -/
structure Op where
  params : List (Var × Ty)
  ret : Ty
  body : Stmt
  res : Var

/-- The operations of a program, by name. -/
abbrev Ops := OpName → Option Op

abbrev State := Var → Option Val

/-- `v : τ`. -/
inductive HasType : Val → Ty → Prop where
  | bool (b : Bool) : HasType (.bare (.bool b)) .bool
  | num (n : Int) : HasType (.bare (.num n)) .num
  | comp {k p t} : HasType (.bare p) t → HasType (.comp k p) (.comp k t)
  | orl {v a b} : HasType v a → HasType v (.or a b)
  | orr {v a b} : HasType v b → HasType v (.or a b)

/-! ### Small utilities -/

/-- Function update. -/
def upd {α : Type} [DecidableEq α] {β : Type} (f : α → β) (a : α) (b : β) : α → β :=
  fun x => if x = a then b else f x

@[simp] theorem upd_same {α : Type} [DecidableEq α] {β : Type} (f : α → β) (a : α) (b : β) :
    upd f a b a = b := by simp [upd]

@[simp] theorem upd_other {α : Type} [DecidableEq α] {β : Type} (f : α → β) (a : α) (b : β)
    (x : α) (h : x ≠ a) : upd f a b x = f x := by simp [upd, h]

/-- Pointwise relation of two lists of the same length. -/
inductive Forall₂ {α β : Type} (R : α → β → Prop) : List α → List β → Prop where
  | nil : Forall₂ R [] []
  | cons {a b as bs} : R a b → Forall₂ R as bs → Forall₂ R (a :: as) (b :: bs)

def emptyS : State := fun _ => none

/-- The initial state `[x_i ↦ v_i]`, bound left to right. -/
def bindS : List (Var × Ty) → List Val → State → State
  | (x, _) :: ps, v :: vs, st => bindS ps vs (upd st x (some v))
  | _, _, st => st

/-! ### Semantics -/

/-- `⟦e⟧(σ)`: partial, with short-circuit connectives. -/
def eval : Expr → State → Option Val
  | .prim p, _ => some (.bare p)
  | .var x, st => st x
  | .binop f e₁ e₂, st =>
    match eval e₁ st, eval e₂ st with
    | some (.bare p₁), some (.bare p₂) => some (.bare (f p₁ p₂))
    | _, _ => none
  | .chk c x, st =>
    match st x with
    | some (.comp k _) => some (.bare (.bool (c.set.mem k)))
    | some (.bare _) => some (.bare (.bool false))
    | none => none
  | .get x, st =>
    match st x with
    | some (.comp _ p) => some (.bare p)
    | _ => none
  | .not e, st =>
    match eval e st with
    | some (.bare (.bool b)) => some (.bare (.bool (!b)))
    | _ => none
  | .and e₁ e₂, st =>
    match eval e₁ st with
    | some (.bare (.bool false)) => some (.bare (.bool false))
    | some (.bare (.bool true)) =>
      (match eval e₂ st with
       | some (.bare (.bool b)) => some (.bare (.bool b))
       | _ => none)
    | _ => none
  | .or e₁ e₂, st =>
    match eval e₁ st with
    | some (.bare (.bool true)) => some (.bare (.bool true))
    | some (.bare (.bool false)) =>
      (match eval e₂ st with
       | some (.bare (.bool b)) => some (.bare (.bool b))
       | _ => none)
    | _ => none

/-- `⟦s⟧(σ) = σ'`, with `⟦op⟧` inlined at the call rule: the callee runs its
body from `[x_i ↦ v_i]` and returns the value of its result variable. -/
inductive SExec (ops : Ops) : Stmt → State → State → Prop where
  | skip {st} : SExec ops .skip st st
  | assign {x e st v} : eval e st = some v → SExec ops (.assign x e) st (upd st x (some v))
  | call {x f args st o vs st₁ v} :
      ops f = some o →
      Forall₂ (fun a v => st a = some v) args vs →
      vs.length = o.params.length →
      SExec ops o.body (bindS o.params vs emptyS) st₁ →
      st₁ o.res = some v →
      SExec ops (.call x f args) st (upd st x (some v))
  | mk {x k y st p} : st y = some (.bare p) →
      SExec ops (.mk x k y) st (upd st x (some (.comp k p)))
  | seq {s₁ s₂ st st₁ st₂} : SExec ops s₁ st st₁ → SExec ops s₂ st₁ st₂ →
      SExec ops (.seq s₁ s₂) st st₂
  | iteT {e s₁ s₂ st st'} : eval e st = some (.bare (.bool true)) → SExec ops s₁ st st' →
      SExec ops (.ite e s₁ s₂) st st'
  | iteF {e s₁ s₂ st st'} : eval e st = some (.bare (.bool false)) → SExec ops s₂ st st' →
      SExec ops (.ite e s₁ s₂) st st'

/-- `⟦op⟧(v_i) = v`. -/
def OExec (ops : Ops) (o : Op) (vs : List Val) (v : Val) : Prop :=
  vs.length = o.params.length ∧
  ∃ st₁, SExec ops o.body (bindS o.params vs emptyS) st₁ ∧ st₁ o.res = some v

end Minipoly
