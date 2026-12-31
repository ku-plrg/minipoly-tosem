/-
  The fragment of JavaScript that the translation of Section 4 produces, with a
  big-step semantics: `var` declarations (function-scoped, so an assignment to
  the store), `if`, `try-catch`, `throw`, `return`, function calls, and the
  three functions of Assumption 2.
-/
import Minipoly.Core

namespace Minipoly

/-- JavaScript values, with what the report assumes about them.

* "We identify each primitive with the JavaScript value that represents it":
  `prim`, `prim_inj`.
* The flag is "one of three distinct constants": `flag`, `flag_inj`.
* Assumption 2 (Tags are fresh): `tag`, `untag`, `isTagged` and the three
  equations. That none of the three throws is built in: they are total. -/
structure JSModel where
  JV : Type
  prim : Prim → JV
  flag : Kind → JV
  tag : JV → JV
  untag : JV → JV
  isTagged : JV → Bool
  prim_inj : ∀ p p', prim p = prim p' → p = p'
  flag_inj : ∀ k k', flag k = flag k' → k = k'
  isTagged_tag : ∀ w, isTagged (tag w) = true
  untag_tag : ∀ w, untag (tag w) = w
  isTagged_prim : ∀ p, isTagged (prim p) = false

/-- JavaScript variables: `x`, `x_flag`, and the variable `e` of a `catch`. -/
inductive JVar where
  | val (x : Var)
  | flg (x : Var)
  | exn
  deriving DecidableEq

inductive JExpr where
  | lit (p : Prim)
  | flagLit (k : Kind)
  | v (a : JVar)
  | binop (f : Prim → Prim → Prim) (e₁ e₂ : JExpr)
  /-- `x_flag ∈ K`: the comparison of the flag with the constants of `K`. -/
  | flagIn (x : Var) (K : CTy)
  | isTagged (a : JVar)
  | untag (a : JVar)
  | tag (a : JVar)
  | not (e : JExpr)
  | and (e₁ e₂ : JExpr)
  | or (e₁ e₂ : JExpr)

inductive JStmt where
  | skip
  | seq (s₁ s₂ : JStmt)
  /-- `var a = e;` -/
  | assign (a : JVar) (e : JExpr)
  | ite (e : JExpr) (s₁ s₂ : JStmt)
  /-- `var x = f(args);` -/
  | call (x : Var) (f : OpName) (args : List JVar)
  /-- `try { s } catch (e) { h }` -/
  | tryCatch (s h : JStmt)
  | throw (e : JExpr)
  | ret (e : JExpr)

structure JFun where
  params : List JVar
  body : JStmt

section
variable (M : JSModel)

abbrev Store := JVar → Option M.JV

def emptyJ : Store M := fun _ => none

/-- Binding the parameters of a function to its arguments. -/
def bindJ : List JVar → List M.JV → Store M → Store M
  | a :: as, w :: ws, ρ => bindJ as ws (upd ρ a (some w))
  | _, _, ρ => ρ

/-- Evaluation of a JavaScript expression. -/
inductive JEval : JExpr → Store M → M.JV → Prop where
  | lit {ρ} (p : Prim) : JEval (.lit p) ρ (M.prim p)
  | flagLit {ρ} (k : Kind) : JEval (.flagLit k) ρ (M.flag k)
  | v {ρ a w} : ρ a = some w → JEval (.v a) ρ w
  | binop {ρ f e₁ e₂ p₁ p₂} : JEval e₁ ρ (M.prim p₁) → JEval e₂ ρ (M.prim p₂) →
      JEval (.binop f e₁ e₂) ρ (M.prim (f p₁ p₂))
  | flagIn {ρ x K k} : ρ (.flg x) = some (M.flag k) →
      JEval (.flagIn x K) ρ (M.prim (.bool (K.mem k)))
  | isTagged {ρ a w} : ρ a = some w → JEval (.isTagged a) ρ (M.prim (.bool (M.isTagged w)))
  | untag {ρ a w} : ρ a = some w → JEval (.untag a) ρ (M.untag w)
  | tag {ρ a w} : ρ a = some w → JEval (.tag a) ρ (M.tag w)
  | not {ρ e b} : JEval e ρ (M.prim (.bool b)) → JEval (.not e) ρ (M.prim (.bool (!b)))
  | andF {ρ e₁ e₂} : JEval e₁ ρ (M.prim (.bool false)) →
      JEval (.and e₁ e₂) ρ (M.prim (.bool false))
  | andT {ρ e₁ e₂ b} : JEval e₁ ρ (M.prim (.bool true)) → JEval e₂ ρ (M.prim (.bool b)) →
      JEval (.and e₁ e₂) ρ (M.prim (.bool b))
  | orT {ρ e₁ e₂} : JEval e₁ ρ (M.prim (.bool true)) →
      JEval (.or e₁ e₂) ρ (M.prim (.bool true))
  | orF {ρ e₁ e₂ b} : JEval e₁ ρ (M.prim (.bool false)) → JEval e₂ ρ (M.prim (.bool b)) →
      JEval (.or e₁ e₂) ρ (M.prim (.bool b))

/-- How a statement ends: normally in a store, by `return w`, or by throwing
`w` (with the store at that point, which a `catch` continues from). -/
inductive Out where
  | normal (ρ : Store M)
  | ret (w : M.JV)
  | thrw (ρ : Store M) (w : M.JV)

/-- Big-step semantics of statements, over a table of functions. A function
runs in a fresh store that binds its parameters. -/
inductive JExec (funs : OpName → Option JFun) : JStmt → Store M → Out M → Prop where
  | skip {ρ} : JExec funs .skip ρ (.normal ρ)
  | seq {s₁ s₂ ρ ρ₁ o} : JExec funs s₁ ρ (.normal ρ₁) → JExec funs s₂ ρ₁ o →
      JExec funs (.seq s₁ s₂) ρ o
  | seqRet {s₁ s₂ ρ w} : JExec funs s₁ ρ (.ret w) → JExec funs (.seq s₁ s₂) ρ (.ret w)
  | seqThrow {s₁ s₂ ρ ρ₁ w} : JExec funs s₁ ρ (.thrw ρ₁ w) →
      JExec funs (.seq s₁ s₂) ρ (.thrw ρ₁ w)
  | assign {a e ρ w} : JEval M e ρ w → JExec funs (.assign a e) ρ (.normal (upd ρ a (some w)))
  | iteT {e s₁ s₂ ρ o} : JEval M e ρ (M.prim (.bool true)) → JExec funs s₁ ρ o →
      JExec funs (.ite e s₁ s₂) ρ o
  | iteF {e s₁ s₂ ρ o} : JEval M e ρ (M.prim (.bool false)) → JExec funs s₂ ρ o →
      JExec funs (.ite e s₁ s₂) ρ o
  | callRet {x f args ρ fn ws w} :
      funs f = some fn →
      Forall₂ (fun a w => ρ a = some w) args ws →
      JExec funs fn.body (bindJ M fn.params ws (emptyJ M)) (.ret w) →
      JExec funs (.call x f args) ρ (.normal (upd ρ (.val x) (some w)))
  | callThrow {x f args ρ fn ws ρ₁ w} :
      funs f = some fn →
      Forall₂ (fun a w => ρ a = some w) args ws →
      JExec funs fn.body (bindJ M fn.params ws (emptyJ M)) (.thrw ρ₁ w) →
      JExec funs (.call x f args) ρ (.thrw ρ w)
  | tryNormal {s h ρ ρ₁} : JExec funs s ρ (.normal ρ₁) → JExec funs (.tryCatch s h) ρ (.normal ρ₁)
  | tryRet {s h ρ w} : JExec funs s ρ (.ret w) → JExec funs (.tryCatch s h) ρ (.ret w)
  | tryCatch {s h ρ ρ₁ w o} : JExec funs s ρ (.thrw ρ₁ w) →
      JExec funs h (upd ρ₁ .exn (some w)) o → JExec funs (.tryCatch s h) ρ o
  | throw {e ρ w} : JEval M e ρ w → JExec funs (.throw e) ρ (.thrw ρ w)
  | ret {e ρ w} : JEval M e ρ w → JExec funs (.ret e) ρ (.ret w)

/-! ### The semantics is deterministic

So "running `⟦op⟧` terminates, returning `p`" names the only behavior. This is
where the injectivity of `prim` and `flag` is used. -/

theorem JEval.det {e : JExpr} {ρ : Store M} {w w' : M.JV}
    (h : JEval M e ρ w) (h' : JEval M e ρ w') : w = w' := by
  induction h generalizing w' with
  | lit p => cases h'; rfl
  | flagLit k => cases h'; rfl
  | v ha => cases h' with | v ha' => rw [ha] at ha'; exact Option.some.inj ha'
  | binop _ _ ih₁ ih₂ =>
    cases h' with
    | binop h₁ h₂ =>
      have e₁ := M.prim_inj _ _ (ih₁ h₁)
      have e₂ := M.prim_inj _ _ (ih₂ h₂)
      rw [e₁, e₂]
  | flagIn ha =>
    cases h' with
    | flagIn ha' =>
      rw [ha] at ha'
      have := M.flag_inj _ _ (Option.some.inj ha')
      rw [this]
  | isTagged ha => cases h' with | isTagged ha' => rw [ha] at ha'; cases ha'; rfl
  | untag ha => cases h' with | untag ha' => rw [ha] at ha'; cases ha'; rfl
  | tag ha => cases h' with | tag ha' => rw [ha] at ha'; cases ha'; rfl
  | not _ ih =>
    cases h' with
    | not h₁ =>
      have := M.prim_inj _ _ (ih h₁)
      cases this; rfl
  | andF _ ih =>
    cases h' with
    | andF _ => rfl
    | andT h₁ _ => have := M.prim_inj _ _ (ih h₁); cases this
  | andT _ _ ih₁ ih₂ =>
    cases h' with
    | andF h₁ => have := M.prim_inj _ _ (ih₁ h₁); cases this
    | andT _ h₂ => exact ih₂ h₂
  | orT _ ih =>
    cases h' with
    | orT _ => rfl
    | orF h₁ _ => have := M.prim_inj _ _ (ih h₁); cases this
  | orF _ _ ih₁ ih₂ =>
    cases h' with
    | orT h₁ => have := M.prim_inj _ _ (ih₁ h₁); cases this
    | orF _ h₂ => exact ih₂ h₂

theorem Forall₂.lookup_det {ρ : Store M} {args : List JVar} {ws ws' : List M.JV}
    (h : Forall₂ (fun a w => ρ a = some w) args ws)
    (h' : Forall₂ (fun a w => ρ a = some w) args ws') : ws = ws' := by
  induction h generalizing ws' with
  | nil => cases h'; rfl
  | cons ha _ ih =>
    cases h' with
    | cons ha' hr =>
      rw [ha] at ha'
      cases ha'
      rw [ih hr]

theorem JExec.det {funs : OpName → Option JFun} {s : JStmt} {ρ : Store M} {o o' : Out M}
    (h : JExec M funs s ρ o) (h' : JExec M funs s ρ o') : o = o' := by
  induction h generalizing o' with
  | skip => cases h'; rfl
  | seq _ _ ih₁ ih₂ =>
    cases h' with
    | seq h₁ h₂ => cases ih₁ h₁; exact ih₂ h₂
    | seqRet h₁ => cases ih₁ h₁
    | seqThrow h₁ => cases ih₁ h₁
  | seqRet _ ih =>
    cases h' with
    | seq h₁ _ => cases ih h₁
    | seqRet h₁ => exact ih h₁
    | seqThrow h₁ => cases ih h₁
  | seqThrow _ ih =>
    cases h' with
    | seq h₁ _ => cases ih h₁
    | seqRet h₁ => cases ih h₁
    | seqThrow h₁ => exact ih h₁
  | assign he => cases h' with | assign he' => rw [he.det M he']
  | iteT he _ ih =>
    cases h' with
    | iteT _ h₁ => exact ih h₁
    | iteF he' _ => have := M.prim_inj _ _ (he.det M he'); cases this
  | iteF he _ ih =>
    cases h' with
    | iteT he' _ => have := M.prim_inj _ _ (he.det M he'); cases this
    | iteF _ h₁ => exact ih h₁
  | callRet hf hws _ ih =>
    cases h' with
    | callRet hf' hws' hb =>
      rw [hf] at hf'; cases hf'
      cases Forall₂.lookup_det M hws hws'
      cases ih hb; rfl
    | callThrow hf' hws' hb =>
      rw [hf] at hf'; cases hf'
      cases Forall₂.lookup_det M hws hws'
      cases ih hb
  | callThrow hf hws _ ih =>
    cases h' with
    | callRet hf' hws' hb =>
      rw [hf] at hf'; cases hf'
      cases Forall₂.lookup_det M hws hws'
      cases ih hb
    | callThrow hf' hws' hb =>
      rw [hf] at hf'; cases hf'
      cases Forall₂.lookup_det M hws hws'
      cases ih hb; rfl
  | tryNormal _ ih =>
    cases h' with
    | tryNormal h₁ => exact ih h₁
    | tryRet h₁ => cases ih h₁
    | tryCatch h₁ _ => cases ih h₁
  | tryRet _ ih =>
    cases h' with
    | tryNormal h₁ => cases ih h₁
    | tryRet h₁ => exact ih h₁
    | tryCatch h₁ _ => cases ih h₁
  | tryCatch _ _ ih₁ ih₂ =>
    cases h' with
    | tryNormal h₁ => cases ih₁ h₁
    | tryRet h₁ => cases ih₁ h₁
    | tryCatch h₁ h₂ => cases ih₁ h₁; exact ih₂ h₂
  | throw he => cases h' with | throw he' => rw [he.det M he']
  | ret he => cases h' with | ret he' => rw [he.det M he']

end

end Minipoly
