/-
  The hypotheses are satisfiable: a model of JavaScript values in which
  Assumption 2 holds, and a run in which Assumption 1 holds and a return
  completion crosses a call as a tagged value.
-/
import Minipoly.Weak

namespace Minipoly.Example

/-- JavaScript values: primitives, the three flag constants, and boxes that
only `tag` creates (the internal class of the implementation). -/
inductive JV where
  | prim (p : Prim)
  | flag (k : Kind)
  | boxed (w : JV)

def model : JSModel where
  JV := JV
  prim := .prim
  flag := .flag
  tag := .boxed
  untag := fun w => match w with | .boxed w => w | w => w
  isTagged := fun w => match w with | .boxed _ => true | _ => false
  prim_inj := by intro p p' h; cases h; rfl
  flag_inj := by intro k k' h; cases h; rfl
  isTagged_tag := by intro w; rfl
  untag_tag := by intro w; rfl
  isTagged_prim := by intro p; rfl

/-- `f(): return<num> { t := 1; r := return(t); return r }` -/
def f : Op where
  params := []
  ret := .comp .ret .num
  body := .seq (.assign "t" (.prim (.num 1))) (.mk "r" .ret "t")
  res := "r"

def ops : Ops := fun g => if g = "f" then some f else none

theorem exactEnv_upd {env : Env} {st : State} (h : ExactEnv env st) {x : Var} {c : CTy} {v : Val}
    (hv : Exact c v) : ExactEnv (upd env x c) (upd st x (some v)) := by
  intro y w hy
  by_cases hxy : y = x
  · subst hxy; simp at hy; subst hy; simpa using hv
  · rw [upd_other _ _ _ _ hxy] at hy
    rw [upd_other _ _ _ _ hxy]
    exact h y w hy

theorem exactEnv_empty : ExactEnv emptyE emptyS := by
  intro x v hx; simp [emptyS] at hx

/-- The run of `x := f()` from the empty state, with Assumption 1. -/
theorem run : XExec ops (.call "x" "f" []) emptyE emptyS
    (upd emptyS "x" (some (.comp .ret (.num 1)))) := by
  have h₁ : ExactEnv (upd emptyE "t" .empty) (upd emptyS "t" (some (.bare (.num 1)))) :=
    exactEnv_upd exactEnv_empty rfl
  have hbody : XExec ops f.body (bindE f.params emptyE) (bindS f.params [] emptyS)
      (upd (upd emptyS "t" (some (.bare (.num 1)))) "r" (some (.comp .ret (.num 1)))) := by
    refine .seq (st₁ := upd emptyS "t" (some (.bare (.num 1)))) ?_ ?_
    · exact .assign exactEnv_empty rfl h₁
    · exact .mk h₁ (by simp [upd]) (exactEnv_upd h₁ rfl)
  refine .call (o := f) (vs := []) (st₁ := _) exactEnv_empty rfl .nil .nil hbody (by simp [upd, f]) ?_
  exact exactEnv_upd exactEnv_empty rfl

/-- So the translated call ends normally with `x = 1` and `x_flag = return`:
the callee returned the boxed `1`, and the caller untagged it. -/
theorem translated_run :
    ∃ ρ', JExec model (trOps ops) (trStmt ops (.call "x" "f" []) emptyE) (emptyJ model)
        (.normal ρ') ∧
      ρ' (.val "x") = some (JV.prim (.num 1)) ∧ ρ' (.flg "x") = some (JV.flag .ret) := by
  obtain ⟨ρ', hrun, hrep⟩ := sim model run (emptyJ model) (rep_empty model)
  obtain ⟨hval, hflag⟩ := hrep "x" (.comp .ret (.num 1)) (by simp)
  refine ⟨ρ', hrun, hval, ?_⟩
  obtain ⟨k, p, hv, hfl⟩ := hflag (by simp [assem, retTy, ops, f, tocomp, CTy.single, CTy.isEmpty])
  cases hv
  exact hfl

end Minipoly.Example
