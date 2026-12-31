/-
  Section 3 of the report: the completion type analysis and its soundness.
-/
import Minipoly.Core

namespace Minipoly

abbrev Env := Var → CTy

/-- Pointwise order and join of environments. -/
def Env.le (a b : Env) : Prop := ∀ x, (a x).le (b x)
def Env.join (a b : Env) : Env := fun x => (a x).union (b x)

def emptyE : Env := fun _ => .empty

/-- `v ∈ γ(c)`: a primitive, or a completion whose kind is in `c`. -/
def Gamma (c : CTy) : Val → Prop
  | .bare _ => True
  | .comp k _ => c.mem k = true

/-- `Γ ⊨ σ`. -/
def Models (env : Env) (st : State) : Prop := ∀ x v, st x = some v → Gamma (env x) v

/-! ### Facts about γ: (1) monotone, (2) exact on meets, (3) difference -/

theorem CTy.le_refl (c : CTy) : c.le c := fun _ h => h

theorem CTy.le_trans {a b c : CTy} (h₁ : a.le b) (h₂ : b.le c) : a.le c :=
  fun k h => h₂ k (h₁ k h)

theorem CTy.mem_union (a b : CTy) (k : Kind) :
    (a.union b).mem k = (a.mem k || b.mem k) := by cases k <;> rfl

theorem CTy.mem_inter (a b : CTy) (k : Kind) :
    (a.inter b).mem k = (a.mem k && b.mem k) := by cases k <;> rfl

theorem CTy.mem_diff (a b : CTy) (k : Kind) :
    (a.diff b).mem k = (a.mem k && !b.mem k) := by cases k <;> rfl

theorem CTy.mem_single (k k' : Kind) : (CTy.single k).mem k' = decide (k' = k) := by
  cases k <;> cases k' <;> rfl

theorem CTy.mem_empty (k : Kind) : CTy.empty.mem k = false := by cases k <;> rfl

theorem CTy.le_union_left (a b : CTy) : a.le (a.union b) := by
  intro k h; simp [CTy.mem_union, h]

theorem CTy.le_union_right (a b : CTy) : b.le (a.union b) := by
  intro k h; simp [CTy.mem_union, h]

theorem CTy.union_le {a b c : CTy} (h₁ : a.le c) (h₂ : b.le c) : (a.union b).le c := by
  intro k h
  simp [CTy.mem_union] at h
  cases h with
  | inl h => exact h₁ k h
  | inr h => exact h₂ k h

theorem CTy.inter_le (a b : CTy) : (a.inter b).le a := by
  intro k h; simp [CTy.mem_inter] at h; exact h.1

theorem CTy.diff_le (a b : CTy) : (a.diff b).le a := by
  intro k h; simp [CTy.mem_diff] at h; exact h.1

theorem CTy.isEmpty_iff (c : CTy) : c.isEmpty = true ↔ ∀ k, c.mem k = false := by
  constructor
  · intro h k
    cases c with | mk n t r =>
    cases k <;> simp_all [CTy.isEmpty, CTy.mem]
  · intro h
    have h1 := h .normal; have h2 := h .throw; have h3 := h .ret
    cases c with | mk n t r =>
    simp_all [CTy.isEmpty, CTy.mem]

theorem CTy.not_isEmpty_of_mem {c : CTy} {k : Kind} (h : c.mem k = true) :
    c.isEmpty = false := by
  cases hc : c.isEmpty with
  | false => rfl
  | true => rw [(CTy.isEmpty_iff c).1 hc k] at h; cases h

/-- Fact (1): γ is monotone. -/
theorem gamma_mono {c c' : CTy} (h : c.le c') {v : Val} : Gamma c v → Gamma c' v := by
  cases v with
  | bare p => intro _; trivial
  | comp k p => exact h k

/-- Fact (2): γ is exact on meets. -/
theorem gamma_meet (c c' : CTy) (v : Val) :
    Gamma (c.inter c') v ↔ (Gamma c v ∧ Gamma c' v) := by
  cases v with
  | bare p => simp [Gamma]
  | comp k p => simp [Gamma, CTy.mem_inter]

/-- Fact (3): removing kinds that a value does not have keeps the value. -/
theorem gamma_diff {c K : CTy} {v : Val} (h : Gamma c v)
    (hK : ∀ k p, v = .comp k p → K.mem k = false) : Gamma (c.diff K) v := by
  cases v with
  | bare p => trivial
  | comp k p =>
    have := hK k p rfl
    simp [Gamma, CTy.mem_diff] at *
    exact ⟨h, this⟩

/-! ### Abstract semantics -/

/-- `α : Ty → CTy`. -/
def tocomp : Ty → CTy
  | .bool => .empty
  | .num => .empty
  | .comp k _ => .single k
  | .or a b => (tocomp a).union (tocomp b)

/-- The abstract expression semantics. -/
def aesem : Expr → Env → CTy
  | .var x, env => env x
  | _, _ => .empty

/-- `refine(Γ, e, b)`. -/
def refine : Expr → Bool → Env → Env
  | .chk c x, true, env => upd env x ((env x).inter c.set)
  | .chk c x, false, env => upd env x ((env x).diff c.set)
  | .not e, b, env => refine e (!b) env
  | .and e₁ e₂, true, env => refine e₂ true (refine e₁ true env)
  | .and e₁ e₂, false, env => (refine e₁ false env).join (refine e₂ false env)
  | .or e₁ e₂, true, env => (refine e₁ true env).join (refine e₂ true env)
  | .or e₁ e₂, false, env => refine e₂ false (refine e₁ false env)
  | _, _, env => env

/-- The completion type of a call of `f`: that of its declared return type. -/
def retTy (ops : Ops) (f : OpName) : CTy :=
  match ops f with
  | some o => tocomp o.ret
  | none => .empty

/-- The abstract statement semantics. -/
def assem (ops : Ops) : Stmt → Env → Env
  | .skip, env => env
  | .assign x e, env => upd env x (aesem e env)
  | .call x f _, env => upd env x (retTy ops f)
  | .mk x k _, env => upd env x (.single k)
  | .seq s₁ s₂, env => assem ops s₂ (assem ops s₁ env)
  | .ite e s₁ s₂, env =>
    (assem ops s₁ (refine e true env)).join (assem ops s₂ (refine e false env))

/-! ### Lemmas -/

theorem Env.le_refl (a : Env) : a.le a := fun x => CTy.le_refl (a x)

theorem Env.le_trans {a b c : Env} (h₁ : a.le b) (h₂ : b.le c) : a.le c :=
  fun x => CTy.le_trans (h₁ x) (h₂ x)

theorem Env.le_join_left (a b : Env) : a.le (a.join b) := fun _ => CTy.le_union_left _ _
theorem Env.le_join_right (a b : Env) : b.le (a.join b) := fun _ => CTy.le_union_right _ _

theorem Env.join_le {a b c : Env} (h₁ : a.le c) (h₂ : b.le c) : (a.join b).le c :=
  fun x => CTy.union_le (h₁ x) (h₂ x)

/-- Lemma 3.1 (Monotonicity of ⊨). -/
theorem models_mono {env env' : Env} {st : State} (h : Models env st) (hle : env.le env') :
    Models env' st :=
  fun x v hx => gamma_mono (hle x) (h x v hx)

/-- Lemma 3.2 (Abstraction of types), first claim. -/
theorem absty {v : Val} {t : Ty} (h : HasType v t) : Gamma (tocomp t) v := by
  induction h with
  | bool b => trivial
  | num n => trivial
  | comp _ _ => simp [Gamma, tocomp, CTy.mem_single]
  | orl _ ih => exact gamma_mono (CTy.le_union_left _ _) ih
  | orr _ ih => exact gamma_mono (CTy.le_union_right _ _) ih

/-- Lemma 3.2, second claim: the kind of a completion is in the type. -/
theorem absty_kind {k : Kind} {p : Prim} {t : Ty} (h : HasType (.comp k p) t) :
    (tocomp t).mem k = true := absty h

/-- Every expression but a variable evaluates to a bare primitive. -/
theorem eval_bare_of_not_var {e : Expr} {st : State} {v : Val}
    (hv : ∀ x, e ≠ .var x) (h : eval e st = some v) : ∃ p, v = .bare p := by
  cases e with
  | prim p => simp [eval] at h; exact ⟨p, h.symm⟩
  | var x => exact absurd rfl (hv x)
  | binop f e₁ e₂ =>
    simp only [eval] at h
    split at h
    · simp at h; exact ⟨_, h.symm⟩
    · cases h
  | chk c x =>
    simp only [eval] at h
    split at h
    · simp at h; exact ⟨_, h.symm⟩
    · simp at h; exact ⟨_, h.symm⟩
    · cases h
  | get x =>
    simp only [eval] at h
    split at h
    · simp at h; exact ⟨_, h.symm⟩
    · cases h
  | not e =>
    simp only [eval] at h
    split at h
    · simp at h; exact ⟨_, h.symm⟩
    · cases h
  | and e₁ e₂ =>
    simp only [eval] at h
    split at h
    · simp at h; exact ⟨_, h.symm⟩
    · split at h
      · simp at h; exact ⟨_, h.symm⟩
      · cases h
    · cases h
  | or e₁ e₂ =>
    simp only [eval] at h
    split at h
    · simp at h; exact ⟨_, h.symm⟩
    · split at h
      · simp at h; exact ⟨_, h.symm⟩
      · cases h
    · cases h

/-- Lemma 3.3 (Soundness of the abstract expression semantics). -/
theorem expr_sound {env : Env} {st : State} (hm : Models env st) {e : Expr} {v : Val}
    (h : eval e st = some v) : Gamma (aesem e env) v := by
  cases e with
  | var x => exact hm x v h
  | prim p => obtain ⟨p, rfl⟩ := eval_bare_of_not_var (by intro x hx; cases hx) h; trivial
  | binop f e₁ e₂ => obtain ⟨p, rfl⟩ := eval_bare_of_not_var (by intro x hx; cases hx) h; trivial
  | chk c x => obtain ⟨p, rfl⟩ := eval_bare_of_not_var (by intro x hx; cases hx) h; trivial
  | get x => obtain ⟨p, rfl⟩ := eval_bare_of_not_var (by intro x hx; cases hx) h; trivial
  | not e => obtain ⟨p, rfl⟩ := eval_bare_of_not_var (by intro x hx; cases hx) h; trivial
  | and e₁ e₂ => obtain ⟨p, rfl⟩ := eval_bare_of_not_var (by intro x hx; cases hx) h; trivial
  | or e₁ e₂ => obtain ⟨p, rfl⟩ := eval_bare_of_not_var (by intro x hx; cases hx) h; trivial

theorem models_upd {env : Env} {st : State} (hm : Models env st) {x : Var} {c : CTy} {v : Val}
    (h : Gamma c v) : Models (upd env x c) (upd st x (some v)) := by
  intro y w hy
  by_cases hxy : y = x
  · subst hxy; simp at hy; subst hy; simpa using h
  · simp [hxy] at hy ⊢; exact hm y w hy

/-- Changing the type of one variable to one that still admits its value. -/
theorem models_upd_env {env : Env} {st : State} (hm : Models env st) {x : Var} {c : CTy}
    (h : ∀ v, st x = some v → Gamma c v) : Models (upd env x c) st := by
  intro y w hy
  by_cases hxy : y = x
  · subst hxy; simpa using h w hy
  · simp [hxy]; exact hm y w hy

/-- Lemma 3.4 (Soundness of `refine`). -/
theorem refine_sound {e : Expr} : ∀ {env : Env} {st : State} {b : Bool},
    Models env st → eval e st = some (.bare (.bool b)) → Models (refine e b env) st := by
  induction e with
  | prim p => intro env st b hm _; cases b <;> exact hm
  | var _ => intro env st b hm _; cases b <;> exact hm
  | binop f e₁ e₂ _ _ => intro env st b hm _; cases b <;> exact hm
  | get _ => intro env st b hm _; cases b <;> exact hm
  | chk c x =>
    intro env st b hm h
    simp only [eval] at h
    cases b with
    | true =>
      refine models_upd_env hm ?_
      intro v hv
      rw [hv] at h
      cases v with
      | bare p => trivial
      | comp k p =>
        simp at h
        exact (gamma_meet _ _ _).2 ⟨hm x _ hv, h⟩
    | false =>
      refine models_upd_env hm ?_
      intro v hv
      rw [hv] at h
      refine gamma_diff (hm x _ hv) ?_
      intro k p hk
      subst hk
      simpa using h
  | not e ih =>
    intro env st b hm h
    simp only [eval] at h
    split at h
    · rename_i b' hb'
      have hb : (!b') = b := by simpa using h
      have : b' = !b := by rw [← hb]; simp
      subst this
      simpa [refine] using ih hm hb'
    · cases h
  | and e₁ e₂ ih₁ ih₂ =>
    intro env st b hm h
    simp only [eval] at h
    split at h
    · rename_i h₁
      simp at h; subst h
      exact models_mono (ih₁ hm h₁) (Env.le_join_left _ _)
    · rename_i h₁
      split at h
      · rename_i b' h₂
        simp at h; subst h
        cases b' with
        | true => exact ih₂ (ih₁ hm h₁) h₂
        | false => exact models_mono (ih₂ hm h₂) (Env.le_join_right _ _)
      · cases h
    · cases h
  | or e₁ e₂ ih₁ ih₂ =>
    intro env st b hm h
    simp only [eval] at h
    split at h
    · rename_i h₁
      simp at h; subst h
      exact models_mono (ih₁ hm h₁) (Env.le_join_left _ _)
    · rename_i h₁
      split at h
      · rename_i b' h₂
        simp at h; subst h
        cases b' with
        | false => exact ih₂ (ih₁ hm h₁) h₂
        | true => exact models_mono (ih₂ hm h₂) (Env.le_join_right _ _)
      · cases h
    · cases h

theorem upd_le {env : Env} {x : Var} {c : CTy} (h : c.le (env x)) : Env.le (upd env x c) env := by
  intro y
  by_cases hxy : y = x
  · subst hxy; simpa using h
  · simp [hxy]; exact CTy.le_refl _

/-- Lemma 3.5 (`refine` is reductive). -/
theorem refine_reductive (e : Expr) : ∀ (b : Bool) (env : Env), (refine e b env).le env := by
  induction e with
  | prim p => intro b env; cases b <;> exact Env.le_refl _
  | var x => intro b env; cases b <;> exact Env.le_refl _
  | binop f e₁ e₂ _ _ => intro b env; cases b <;> exact Env.le_refl _
  | get x => intro b env; cases b <;> exact Env.le_refl _
  | chk c x =>
    intro b env
    cases b with
    | true => exact upd_le (CTy.inter_le _ _)
    | false => exact upd_le (CTy.diff_le _ _)
  | not e ih => intro b env; exact ih (!b) env
  | and e₁ e₂ ih₁ ih₂ =>
    intro b env
    cases b with
    | true => exact Env.le_trans (ih₂ true _) (ih₁ true env)
    | false => exact Env.join_le (ih₁ false env) (ih₂ false env)
  | or e₁ e₂ ih₁ ih₂ =>
    intro b env
    cases b with
    | true => exact Env.join_le (ih₁ true env) (ih₂ true env)
    | false => exact Env.le_trans (ih₂ false _) (ih₁ false env)

/-- The assumption that type annotations are sound, for return types:
every value an operation returns has its declared return type. -/
def AnnSound (ops : Ops) : Prop :=
  ∀ f o vs v, ops f = some o → OExec ops o vs v → HasType v o.ret

/-- Theorem 3.6 (Soundness of the completion type analysis). -/
theorem soundness {ops : Ops} (hann : AnnSound ops) {s : Stmt} {st st' : State}
    (h : SExec ops s st st') : ∀ {env : Env}, Models env st → Models (assem ops s env) st' := by
  induction h with
  | skip => intro env hm; exact hm
  | assign he => intro env hm; exact models_upd hm (expr_sound hm he)
  | @call x f args st o vs st₁ v hf hargs hlen hbody hres _ =>
    intro env hm
    refine models_upd hm ?_
    have ht : HasType v o.ret := hann f o vs v hf ⟨hlen, st₁, hbody, hres⟩
    simpa [retTy, hf] using absty ht
  | @mk x k y st p hy =>
    intro env hm
    exact models_upd hm (by simp [Gamma, CTy.mem_single])
  | seq _ _ ih₁ ih₂ => intro env hm; exact ih₂ (ih₁ hm)
  | iteT he _ ih =>
    intro env hm
    exact models_mono (ih (refine_sound hm he)) (Env.le_join_left _ _)
  | iteF he _ ih =>
    intro env hm
    exact models_mono (ih (refine_sound hm he)) (Env.le_join_right _ _)

/-- Corollary 3.7 (Completions are tracked): a variable holds a completion of
kind `k` after `s` only if `k` is in its type. -/
theorem kinds_tracked {ops : Ops} (hann : AnnSound ops) {s : Stmt} {st st' : State}
    (h : SExec ops s st st') {env : Env} (hm : Models env st) {x : Var} {k : Kind} {p : Prim}
    (hx : st' x = some (.comp k p)) : (assem ops s env x).mem k = true :=
  soundness hann h hm x _ hx

end Minipoly
