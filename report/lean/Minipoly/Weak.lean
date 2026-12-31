/-
  Assumption 1 with a weaker notion of exact typing.

  The report defines "c exactly types v" to include `kindof(v) ∈ c`, and then
  remarks that exactness "says nothing beyond soundness about which completion
  kind a variable holds". The two do not agree: the definition as written does
  say which kind. This file shows that the remark describes what is needed. The
  weaker assumption (a type is empty exactly when the value is bare), together
  with sound type annotations, gives the assumption of `Correctness.lean` by
  the soundness theorem of Section 3, and so the correctness theorem.
-/
import Minipoly.Correctness

namespace Minipoly

/-- `c = ∅` exactly when `v` is bare. -/
def WExact (c : CTy) : Val → Prop
  | .bare _ => c.isEmpty = true
  | .comp _ _ => c.isEmpty = false

def WExactEnv (env : Env) (st : State) : Prop := ∀ x v, st x = some v → WExact (env x) v

theorem WExact.exact {c : CTy} {v : Val} (h : WExact c v) (hg : Gamma c v) : Exact c v := by
  cases v with
  | bare p => exact h
  | comp k p => exact hg

theorem Exact.weak {c : CTy} {v : Val} (h : Exact c v) : WExact c v := by
  cases v with
  | bare p => exact h
  | comp k p => exact CTy.not_isEmpty_of_mem h

theorem WExactEnv.exact {env : Env} {st : State} (h : WExactEnv env st) (hm : Models env st) :
    ExactEnv env st := fun x v hx => (h x v hx).exact (hm x v hx)

/-- A run in which the weak form of Assumption 1 holds, and in which every
value passed to a parameter has the parameter's declared type. -/
inductive WXExec (ops : Ops) : Stmt → Env → State → State → Prop where
  | skip {env st} : WExactEnv env st → WXExec ops .skip env st st
  | assign {x e env st v} :
      WExactEnv env st → eval e st = some v →
      WExactEnv (assem ops (.assign x e) env) (upd st x (some v)) →
      WXExec ops (.assign x e) env st (upd st x (some v))
  | call {x f args env st o vs st₁ v} :
      WExactEnv env st →
      ops f = some o →
      Forall₂ (fun a v => st a = some v) args vs →
      Forall₂ (fun (p : Var × Ty) v => WExact (tocomp p.2) v ∧ HasType v p.2) o.params vs →
      WXExec ops o.body (bindE o.params emptyE) (bindS o.params vs emptyS) st₁ →
      st₁ o.res = some v →
      WExactEnv (assem ops (.call x f args) env) (upd st x (some v)) →
      WXExec ops (.call x f args) env st (upd st x (some v))
  | mk {x k y env st p} :
      WExactEnv env st → st y = some (.bare p) →
      WExactEnv (assem ops (.mk x k y) env) (upd st x (some (.comp k p))) →
      WXExec ops (.mk x k y) env st (upd st x (some (.comp k p)))
  | seq {s₁ s₂ env st st₁ st₂} :
      WXExec ops s₁ env st st₁ → WXExec ops s₂ (assem ops s₁ env) st₁ st₂ →
      WXExec ops (.seq s₁ s₂) env st st₂
  | iteT {e s₁ s₂ env st st'} :
      WExactEnv env st → eval e st = some (.bare (.bool true)) →
      WXExec ops s₁ (refine e true env) st st' →
      WExactEnv (assem ops (.ite e s₁ s₂) env) st' →
      WXExec ops (.ite e s₁ s₂) env st st'
  | iteF {e s₁ s₂ env st st'} :
      WExactEnv env st → eval e st = some (.bare (.bool false)) →
      WXExec ops s₂ (refine e false env) st st' →
      WExactEnv (assem ops (.ite e s₁ s₂) env) st' →
      WXExec ops (.ite e s₁ s₂) env st st'

theorem Forall₂.imp {α β : Type} {R S : α → β → Prop} (h : ∀ a b, R a b → S a b)
    {as : List α} {bs : List β} (hf : Forall₂ R as bs) : Forall₂ S as bs := by
  induction hf with
  | nil => exact .nil
  | cons hab _ ih => exact .cons (h _ _ hab) ih

/-- `Γ₀ ⊨ σ₀`, from the declared types of the parameters and Lemma 3.2. -/
theorem models_bind {params : List (Var × Ty)} {vs : List Val}
    (h : Forall₂ (fun (p : Var × Ty) v => HasType v p.2) params vs) :
    ∀ {env : Env} {st : State}, Models env st →
      Models (bindE params env) (bindS params vs st) := by
  induction h with
  | nil => intro env st hm; exact hm
  | @cons p v ps vs' hp _ ih =>
    intro env st hm
    obtain ⟨x, t⟩ := p
    exact ih (models_upd hm (absty hp))

/-- With sound annotations, the weak assumption gives the one of
`Correctness.lean`: the kinds come from Theorem 3.6. -/
theorem WXExec.strengthen {ops : Ops} (hann : AnnSound ops) {s : Stmt} {env : Env}
    {st st' : State} (h : WXExec ops s env st st') :
    Models env st → XExec ops s env st st' := by
  induction h with
  | skip hpre => intro hm; exact .skip (hpre.exact hm)
  | assign hpre he hpost =>
    intro hm
    exact .assign (hpre.exact hm) he (hpost.exact (soundness hann (.assign he) hm))
  | @call x f args env st o vs st₁ v hpre hf hargs hpar _ hres hpost ih =>
    intro hm
    have hm₀ : Models (bindE o.params emptyE) (bindS o.params vs emptyS) :=
      models_bind (Forall₂.imp (fun _ _ h => h.2) hpar) (fun x v hx => by simp [emptyS] at hx)
    have hb := ih hm₀
    have hpar' : Forall₂ (fun (p : Var × Ty) v => Exact (tocomp p.2) v) o.params vs :=
      Forall₂.imp (fun _ _ h => h.1.exact (absty h.2)) hpar
    have hs : SExec ops (.call x f args) st (upd st x (some v)) :=
      .call hf hargs hpar'.length.symm hb.toSExec hres
    exact .call (hpre.exact hm) hf hargs hpar' hb hres (hpost.exact (soundness hann hs hm))
  | mk hpre hy hpost =>
    intro hm
    exact .mk (hpre.exact hm) hy (hpost.exact (soundness hann (.mk hy) hm))
  | seq _ _ ih₁ ih₂ =>
    intro hm
    have h₁ := ih₁ hm
    exact .seq h₁ (ih₂ (soundness hann h₁.toSExec hm))
  | iteT hpre he _ hpost ih =>
    intro hm
    have hb := ih (refine_sound hm he)
    exact .iteT (hpre.exact hm) he hb
      (hpost.exact (soundness hann (.iteT he hb.toSExec) hm))
  | iteF hpre he _ hpost ih =>
    intro hm
    have hb := ih (refine_sound hm he)
    exact .iteF (hpre.exact hm) he hb
      (hpost.exact (soundness hann (.iteF he hb.toSExec) hm))

/-- Theorem 4.5 under the weak assumption and sound annotations. -/
theorem trans_correct_weak (M : JSModel) {ops : Ops} (hann : AnnSound ops) {o : Op}
    {vs : List Val} {st₁ : State} {v : Val}
    (hpar : Forall₂ (fun (p : Var × Ty) v => HasType v p.2) o.params vs)
    (hbody : WXExec ops o.body (bindE o.params emptyE) (bindS o.params vs emptyS) st₁)
    (hres : st₁ o.res = some v)
    {ρ₀ : Store M} (hrep : Rep M ρ₀ (bindE o.params emptyE) (bindS o.params vs emptyS)) :
    ∃ out, JExec M (trOps ops) (trOp ops o).body ρ₀ out ∧ OutMatches M v out :=
  trans_correct M
    (hbody.strengthen hann (models_bind hpar (fun x v hx => by simp [emptyS] at hx))) hres hrep

end Minipoly
