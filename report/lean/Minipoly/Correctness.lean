/-
  Section 4.1 and 4.5 of the report: the two assumptions, the representation
  relation, and the correctness of the translation.
-/
import Minipoly.Translation

namespace Minipoly

/-! ### Assumption 1 (Completions and bare values do not mix) -/

/-- `c` exactly types `v`: `c = ∅` implies `v` is bare, and `c ≠ ∅` implies `v`
is a completion whose kind is in `c` (see `exact_iff`). -/
def Exact (c : CTy) : Val → Prop
  | .bare _ => c.isEmpty = true
  | .comp k _ => c.mem k = true

/-- The definition of the report, word for word. -/
theorem exact_iff (c : CTy) (v : Val) :
    Exact c v ↔
      ((c.isEmpty = true → ∃ p, v = .bare p) ∧
       (c.isEmpty = false → ∃ k p, v = .comp k p ∧ c.mem k = true)) := by
  cases v with
  | bare p =>
    constructor
    · intro h
      refine ⟨fun _ => ⟨p, rfl⟩, ?_⟩
      intro h'
      have h0 : c.isEmpty = true := h
      rw [h0] at h'
      cases h'
    · intro h
      obtain ⟨_, h₂⟩ := h
      cases hc : c.isEmpty with
      | true => simp [Exact, hc]
      | false => obtain ⟨k, p', h, _⟩ := h₂ hc; cases h
  | comp k p =>
    constructor
    · intro h
      have hne := CTy.not_isEmpty_of_mem h
      refine ⟨?_, fun _ => ⟨k, p, rfl, h⟩⟩
      intro h'
      rw [hne] at h'
      cases h'
    · intro h
      obtain ⟨h₁, h₂⟩ := h
      cases hc : c.isEmpty with
      | true => obtain ⟨p', h⟩ := h₁ hc; cases h
      | false => obtain ⟨k', p', h, hm⟩ := h₂ hc; cases h; exact hm

/-- `Γ` exactly types every variable of `σ`. -/
def ExactEnv (env : Env) (st : State) : Prop := ∀ x v, st x = some v → Exact (env x) v

theorem Exact.gamma {c : CTy} {v : Val} (h : Exact c v) : Gamma c v := by
  cases v with
  | bare p => trivial
  | comp k p => exact h

theorem ExactEnv.models {env : Env} {st : State} (h : ExactEnv env st) : Models env st :=
  fun x v hx => (h x v hx).gamma

/-- A run of `s` from `σ` to `σ'` in which Assumption 1 holds: the analysis
result exactly types every state the run reaches (before and after each
statement, in callees too), every value passed to a parameter is exactly typed
by the completion type of the parameter's declared type, and so is every value
returned (the last premise of `call`, since the type of the assigned variable is
that of the declared return type). -/
inductive XExec (ops : Ops) : Stmt → Env → State → State → Prop where
  | skip {env st} : ExactEnv env st → XExec ops .skip env st st
  | assign {x e env st v} :
      ExactEnv env st → eval e st = some v →
      ExactEnv (assem ops (.assign x e) env) (upd st x (some v)) →
      XExec ops (.assign x e) env st (upd st x (some v))
  | call {x f args env st o vs st₁ v} :
      ExactEnv env st →
      ops f = some o →
      Forall₂ (fun a v => st a = some v) args vs →
      Forall₂ (fun (p : Var × Ty) v => Exact (tocomp p.2) v) o.params vs →
      XExec ops o.body (bindE o.params emptyE) (bindS o.params vs emptyS) st₁ →
      st₁ o.res = some v →
      ExactEnv (assem ops (.call x f args) env) (upd st x (some v)) →
      XExec ops (.call x f args) env st (upd st x (some v))
  | mk {x k y env st p} :
      ExactEnv env st → st y = some (.bare p) →
      ExactEnv (assem ops (.mk x k y) env) (upd st x (some (.comp k p))) →
      XExec ops (.mk x k y) env st (upd st x (some (.comp k p)))
  | seq {s₁ s₂ env st st₁ st₂} :
      XExec ops s₁ env st st₁ → XExec ops s₂ (assem ops s₁ env) st₁ st₂ →
      XExec ops (.seq s₁ s₂) env st st₂
  | iteT {e s₁ s₂ env st st'} :
      ExactEnv env st → eval e st = some (.bare (.bool true)) →
      XExec ops s₁ (refine e true env) st st' →
      ExactEnv (assem ops (.ite e s₁ s₂) env) st' →
      XExec ops (.ite e s₁ s₂) env st st'
  | iteF {e s₁ s₂ env st st'} :
      ExactEnv env st → eval e st = some (.bare (.bool false)) →
      XExec ops s₂ (refine e false env) st st' →
      ExactEnv (assem ops (.ite e s₁ s₂) env) st' →
      XExec ops (.ite e s₁ s₂) env st st'

theorem XExec.pre {ops : Ops} {s : Stmt} {env : Env} {st st' : State}
    (h : XExec ops s env st st') : ExactEnv env st := by
  induction h with
  | skip h => exact h
  | assign h _ _ => exact h
  | call h _ _ _ _ _ _ _ => exact h
  | mk h _ _ => exact h
  | seq _ _ ih _ => exact ih
  | iteT h _ _ _ _ => exact h
  | iteF h _ _ _ _ => exact h

theorem XExec.post {ops : Ops} {s : Stmt} {env : Env} {st st' : State}
    (h : XExec ops s env st st') : ExactEnv (assem ops s env) st' := by
  induction h with
  | skip h => exact h
  | assign _ _ h => exact h
  | call _ _ _ _ _ _ h _ => exact h
  | mk _ _ h => exact h
  | seq _ _ _ ih => exact ih
  | iteT _ _ _ h _ => exact h
  | iteF _ _ _ h _ => exact h

theorem Forall₂.length {α β : Type} {R : α → β → Prop} {as : List α} {bs : List β}
    (h : Forall₂ R as bs) : as.length = bs.length := by
  induction h with
  | nil => rfl
  | cons _ _ ih => simp [ih]

/-- Such a run is a run of the semantics of Section 2. -/
theorem XExec.toSExec {ops : Ops} {s : Stmt} {env : Env} {st st' : State}
    (h : XExec ops s env st st') : SExec ops s st st' := by
  induction h with
  | skip _ => exact .skip
  | assign _ he _ => exact .assign he
  | call _ hf hargs hpar _ hres _ ih => exact .call hf hargs hpar.length.symm ih hres
  | mk _ hy _ => exact .mk hy
  | seq _ _ ih₁ ih₂ => exact .seq ih₁ ih₂
  | iteT _ he _ _ ih => exact .iteT he ih
  | iteF _ he _ _ ih => exact .iteF he ih

section
variable (M : JSModel)

/-! ### The representation relation -/

/-- `ρ ▷_Γ σ`. -/
def Rep (ρ : Store M) (env : Env) (st : State) : Prop :=
  ∀ x v, st x = some v →
    ρ (.val x) = some (M.prim (payload v)) ∧
    ((env x).isEmpty = false → ∃ k p, v = .comp k p ∧ ρ (.flg x) = some (M.flag k))

theorem CTy.isEmpty_false_of_le {a b : CTy} (h : a.le b) (ha : a.isEmpty = false) :
    b.isEmpty = false := by
  cases hb : b.isEmpty with
  | false => rfl
  | true =>
    have hb' := (CTy.isEmpty_iff b).1 hb
    have : a.isEmpty = true := by
      rw [CTy.isEmpty_iff]
      intro k
      cases hk : a.mem k with
      | false => rfl
      | true => have := h k hk; rw [hb' k] at this; cases this
    rw [this] at ha; cases ha

/-- Lemma 4.3 (i). -/
theorem rep_anti {ρ : Store M} {env env' : Env} {st : State}
    (h : Rep M ρ env st) (hle : env'.le env) : Rep M ρ env' st := by
  intro x v hx
  obtain ⟨h₁, h₂⟩ := h x v hx
  exact ⟨h₁, fun hne => h₂ (CTy.isEmpty_false_of_le (hle x) hne)⟩

/-- Lemma 4.3 (ii). The hypothesis `Γ ⊑ Γ'` of the report is not needed. -/
theorem rep_mono {ρ : Store M} {env env' : Env} {st : State}
    (h : Rep M ρ env st) (hm : Models env st) (hex : ExactEnv env' st) : Rep M ρ env' st := by
  intro x v hx
  obtain ⟨h₁, h₂⟩ := h x v hx
  refine ⟨h₁, fun hne => ?_⟩
  cases v with
  | bare p => have := hex x _ hx; simp [Exact] at this; rw [this] at hne; cases hne
  | comp k p => exact h₂ (CTy.not_isEmpty_of_mem (hm x _ hx))

/-- Assigning `x`: the store may change only `x`, `x_flag`, and `e`. -/
theorem rep_assign {ρ ρ' : Store M} {env : Env} {st : State} (h : Rep M ρ env st)
    {x : Var} {c : CTy} {v : Val}
    (hframe : ∀ y, y ≠ x → ρ' (.val y) = ρ (.val y) ∧ ρ' (.flg y) = ρ (.flg y))
    (hval : ρ' (.val x) = some (M.prim (payload v)))
    (hflag : c.isEmpty = false → ∃ k p, v = .comp k p ∧ ρ' (.flg x) = some (M.flag k)) :
    Rep M ρ' (upd env x c) (upd st x (some v)) := by
  intro y w hy
  by_cases hxy : y = x
  · subst hxy
    simp at hy; subst hy
    exact ⟨hval, by simpa using hflag⟩
  · rw [upd_other _ _ _ _ hxy] at hy
    rw [upd_other _ _ _ _ hxy]
    obtain ⟨h₁, h₂⟩ := h y w hy
    obtain ⟨f₁, f₂⟩ := hframe y hxy
    exact ⟨by rw [f₁]; exact h₁, fun hne => by rw [f₂]; exact h₂ hne⟩

/-! ### Lemma 4.1 (Expression translation) -/

theorem CTy.inter_isEmpty_of_isEmpty {a : CTy} (b : CTy) (h : a.isEmpty = true) :
    (a.inter b).isEmpty = true := by
  rw [CTy.isEmpty_iff] at *
  intro k; simp [CTy.mem_inter, h k]

theorem CTy.mem_of_diff_empty {a b : CTy} (h : a.diff b = .empty) {k : Kind}
    (hk : a.mem k = true) : b.mem k = true := by
  have : (a.diff b).mem k = false := by rw [h]; exact CTy.mem_empty k
  simp [CTy.mem_diff, hk] at this
  exact this

theorem expr_trans {env : Env} {st : State} {ρ : Store M}
    (hm : Models env st) (hex : ExactEnv env st) (hrep : Rep M ρ env st) {e : Expr} :
    ∀ {v : Val}, eval e st = some v → JEval M (trExpr env e) ρ (M.prim (payload v)) := by
  induction e with
  | prim p => intro v h; simp [eval] at h; subst h; exact .lit p
  | var x => intro v h; exact .v (hrep x v h).1
  | binop f e₁ e₂ ih₁ ih₂ =>
    intro v h
    simp only [eval] at h
    split at h
    · rename_i p₁ p₂ h₁ h₂
      simp at h; subst h
      exact .binop (ih₁ h₁) (ih₂ h₂)
    · cases h
  | chk c x =>
    intro v h
    simp only [eval] at h
    simp only [trExpr]
    split at h
    · rename_i k p hx
      simp at h; subst h
      have hk : (env x).mem k = true := hm x _ hx
      by_cases h₁ : ((env x).inter c.set).isEmpty = true
      · have := (CTy.isEmpty_iff _).1 h₁ k
        simp [CTy.mem_inter, hk] at this
        simp [h₁, payload, this]; exact .lit _
      · by_cases h₂ : (env x).diff c.set = .empty
        · have := CTy.mem_of_diff_empty h₂ hk
          simp [h₁, h₂, payload, this]; exact .lit _
        · obtain ⟨k', p', hv, hfl⟩ := (hrep x _ hx).2 (CTy.not_isEmpty_of_mem hk)
          cases hv
          simp [h₁, h₂, payload]; exact .flagIn hfl
    · rename_i p hx
      simp at h; subst h
      have he : (env x).isEmpty = true := hex x _ hx
      have h₁ := CTy.inter_isEmpty_of_isEmpty c.set he
      simp [h₁, payload]; exact .lit _
    · cases h
  | get x =>
    intro v h
    simp only [eval] at h
    split at h
    · rename_i k p hx
      simp at h; subst h
      exact .v (hrep x _ hx).1
    · cases h
  | not e ih =>
    intro v h
    simp only [eval] at h
    split at h
    · rename_i b hb
      simp at h; subst h
      exact .not (ih hb)
    · cases h
  | and e₁ e₂ ih₁ ih₂ =>
    intro v h
    simp only [eval] at h
    split at h
    · rename_i h₁
      simp at h; subst h
      exact .andF (ih₁ h₁)
    · rename_i h₁
      split at h
      · rename_i b h₂
        simp at h; subst h
        exact .andT (ih₁ h₁) (ih₂ h₂)
      · cases h
    · cases h
  | or e₁ e₂ ih₁ ih₂ =>
    intro v h
    simp only [eval] at h
    split at h
    · rename_i h₁
      simp at h; subst h
      exact .orT (ih₁ h₁)
    · rename_i h₁
      split at h
      · rename_i b h₂
        simp at h; subst h
        exact .orF (ih₁ h₁) (ih₂ h₂)
      · cases h
    · cases h

/-! ### Lemma 4.2 (Calling convention) and the entry store of a callee -/

/-- Lemma 4.2: a value exactly typed by two types is bare for both or for
neither, so caller and callee agree on which arguments carry a flag. -/
theorem conv {c c' : CTy} {v : Val} (h : Exact c v) (h' : Exact c' v) :
    c.isEmpty = c'.isEmpty := by
  cases v with
  | bare p => simp [Exact] at h h'; rw [h, h']
  | comp k p => rw [CTy.not_isEmpty_of_mem h, CTy.not_isEmpty_of_mem h']

/-- The arguments that `pass` produces are defined in the caller's store, and
binding the callee's parameters to them gives a store that represents the
callee's initial state under its initial environment. -/
theorem pass_bind {env : Env} {st : State} {ρ : Store M}
    (hex : ExactEnv env st) (hrep : Rep M ρ env st) {args : List Var} {vs : List Val}
    (hargs : Forall₂ (fun a v => st a = some v) args vs) :
    ∀ {params : List (Var × Ty)},
      Forall₂ (fun (p : Var × Ty) v => Exact (tocomp p.2) v) params vs →
      ∀ (σ : Store M) (env₁ : Env) (st₁ : State), Rep M σ env₁ st₁ →
        ∃ ws, Forall₂ (fun a w => ρ a = some w) (passA env args) ws ∧
          Rep M (bindJ M (passP params) ws σ) (bindE params env₁) (bindS params vs st₁) := by
  induction hargs with
  | nil =>
    intro params hpar σ env₁ st₁ hσ
    cases hpar
    exact ⟨[], .nil, by simpa [passP, bindJ, bindE, bindS] using hσ⟩
  | @cons a v as vs' ha _ ih =>
    intro params hpar σ env₁ st₁ hσ
    cases hpar with
    | @cons p _ ps _ hp hps =>
      obtain ⟨x, t⟩ := p
      have hea : Exact (env a) v := hex a v ha
      have hc := conv hea hp
      obtain ⟨hval, hflag⟩ := hrep a v ha
      cases hv : (env a).isEmpty with
      | true =>
        have hct : (tocomp t).isEmpty = true := by rw [← hc]; exact hv
        have hσ' : Rep M (upd σ (.val x) (some (M.prim (payload v)))) (upd env₁ x (tocomp t))
            (upd st₁ x (some v)) := by
          refine rep_assign M hσ ?_ (by simp) ?_
          · intro y hy; simp [upd, hy]
          · intro hne; rw [hct] at hne; cases hne
        obtain ⟨ws, hws, hr⟩ := ih hps _ _ _ hσ'
        refine ⟨M.prim (payload v) :: ws, ?_, ?_⟩
        · simp only [passA, hv, ite_true]
          exact .cons hval hws
        · simpa [passP, hct, bindJ, bindE, bindS] using hr
      | false =>
        have hct : (tocomp t).isEmpty = false := by rw [← hc]; exact hv
        obtain ⟨k, p, hvk, hfl⟩ := hflag hv
        have hσ' : Rep M (upd (upd σ (.flg x) (some (M.flag k))) (.val x) (some (M.prim (payload v))))
            (upd env₁ x (tocomp t)) (upd st₁ x (some v)) := by
          refine rep_assign M hσ ?_ (by simp) ?_
          · intro y hy; simp [upd, hy]
          · intro _; exact ⟨k, p, hvk, by simp [upd]⟩
        obtain ⟨ws, hws, hr⟩ := ih hps _ _ _ hσ'
        refine ⟨M.flag k :: M.prim (payload v) :: ws, ?_, ?_⟩
        · simp only [passA, hv]
          exact .cons hfl (.cons hval hws)
        · simpa [passP, hct, bindJ, bindE, bindS] using hr

theorem rep_empty : Rep M (emptyJ M) emptyE emptyS := by
  intro x v hx; simp [emptyS] at hx

/-! ### Returns -/

/-- How `⟦op⟧` ends for the result `v` of `op`: it returns `p` for `normal(p)`
or a bare `p`, throws `p` for `throw(p)`, and returns the tagged `p` for
`return(p)`. -/
def OutMatches (v : Val) (o : Out M) : Prop :=
  match v with
  | .bare p => o = .ret (M.prim p)
  | .comp .normal p => o = .ret (M.prim p)
  | .comp .throw p => ∃ ρ, o = .thrw ρ (M.prim p)
  | .comp .ret p => o = .ret (M.tag (M.prim p))

theorem ret_correct (funs : OpName → Option JFun) {ρ : Store M} {env : Env} {st : State}
    (hrep : Rep M ρ env st) {x : Var} {v : Val} (hx : st x = some v)
    (hex : Exact (env x) v) :
    ∃ o, JExec M funs (trRet (env x) x) ρ o ∧ OutMatches M v o := by
  obtain ⟨hval, hflag⟩ := hrep x v hx
  have hlast : JExec M funs (.ret (.v (.val x))) ρ (.ret (M.prim (payload v))) := .ret (.v hval)
  cases v with
  | bare p =>
    have he : (env x).isEmpty = true := hex
    have ht : (env x).t = false := by
      have := (CTy.isEmpty_iff _).1 he .throw; simpa [CTy.mem] using this
    have hr : (env x).r = false := by
      have := (CTy.isEmpty_iff _).1 he .ret; simpa [CTy.mem] using this
    exact ⟨_, by simpa [trRet, ht, hr, payload] using hlast, rfl⟩
  | comp k p =>
    obtain ⟨k', p', hv, hfl⟩ := hflag (CTy.not_isEmpty_of_mem hex)
    cases hv
    cases k with
    | normal =>
      have hnt : JExec M funs (.ite (.flagIn x (.single .throw)) (.throw (.v (.val x))) .skip) ρ
          (.normal ρ) := .iteF (by simpa [CTy.mem_single] using JEval.flagIn (K := .single .throw) hfl) .skip
      have hnr : JExec M funs (.ite (.flagIn x (.single .ret)) (.ret (.tag (.val x))) .skip) ρ
          (.normal ρ) := .iteF (by simpa [CTy.mem_single] using JEval.flagIn (K := .single .ret) hfl) .skip
      refine ⟨.ret (M.prim p), ?_, rfl⟩
      simp only [trRet]
      cases (env x).t <;> cases (env x).r <;> simp
      · exact hlast
      · exact .seq hnr hlast
      · exact .seq hnt hlast
      · exact .seq hnt (.seq hnr hlast)
    | throw =>
      have ht : (env x).t = true := hex
      have hth : JExec M funs (.ite (.flagIn x (.single .throw)) (.throw (.v (.val x))) .skip) ρ
          (.thrw ρ (M.prim p)) :=
        .iteT (by simpa [CTy.mem_single] using JEval.flagIn (K := .single .throw) hfl)
          (.throw (.v hval))
      refine ⟨.thrw ρ (M.prim p), ?_, ρ, rfl⟩
      simp only [trRet, ht]
      exact .seqThrow hth
    | ret =>
      have hr : (env x).r = true := hex
      have hnt : JExec M funs (.ite (.flagIn x (.single .throw)) (.throw (.v (.val x))) .skip) ρ
          (.normal ρ) := .iteF (by simpa [CTy.mem_single] using JEval.flagIn (K := .single .throw) hfl) .skip
      have hrt : JExec M funs (.ite (.flagIn x (.single .ret)) (.ret (.tag (.val x))) .skip) ρ
          (.ret (M.tag (M.prim p))) :=
        .iteT (by simpa [CTy.mem_single] using JEval.flagIn (K := .single .ret) hfl)
          (.ret (.tag hval))
      refine ⟨.ret (M.tag (M.prim p)), ?_, rfl⟩
      simp only [trRet, hr]
      cases (env x).t <;> simp
      · exact .seqRet hrt
      · exact .seq hnt (.seqRet hrt)

/-! ### Calls -/

/-- The part of a call that does not throw: the callee returned `w`, which is
`p` for a normal completion or the tagged `p` for a return completion (and then
the type has `return`, so the untagging line is present). -/
theorem callBody_ok (funs : OpName → Option JFun) {ρ : Store M} {c : CTy} {env : Env}
    {x : Var} {f : OpName} {args : List Var} {fn : JFun} {ws : List M.JV} {w : M.JV}
    {k : Kind} {p : Prim}
    (hf : funs f = some fn)
    (hws : Forall₂ (fun a w => ρ a = some w) (passA env args) ws)
    (hbody : JExec M funs fn.body (bindJ M fn.params ws (emptyJ M)) (.ret w))
    (hk : (k = .normal ∧ w = M.prim p) ∨ (k = .ret ∧ w = M.tag (M.prim p) ∧ c.r = true)) :
    ∃ ρ', JExec M funs (callBody c env x f args) ρ (.normal ρ') ∧
      ρ' (.val x) = some (M.prim p) ∧ ρ' (.flg x) = some (M.flag k) ∧
      ∀ y, y ≠ x → ρ' (.val y) = ρ (.val y) ∧ ρ' (.flg y) = ρ (.flg y) := by
  have hcall : JExec M funs (.call x f (passA env args)) ρ
      (.normal (upd ρ (.val x) (some w))) := .callRet hf hws hbody
  have hfl : JExec M funs (.assign (.flg x) (.flagLit .normal)) (upd ρ (.val x) (some w))
      (.normal (upd (upd ρ (.val x) (some w)) (.flg x) (some (M.flag .normal)))) :=
    .assign (.flagLit _)
  cases hk with
  | inl h =>
    obtain ⟨rfl, rfl⟩ := h
    refine ⟨upd (upd ρ (.val x) (some (M.prim p))) (.flg x) (some (M.flag .normal)), ?_, ?_, ?_, ?_⟩
    · refine .seq hcall (.seq hfl ?_)
      cases c.r with
      | false => exact .skip
      | true =>
        refine .iteF ?_ .skip
        have : JEval M (.isTagged (.val x))
            (upd (upd ρ (.val x) (some (M.prim p))) (.flg x) (some (M.flag .normal)))
            (M.prim (.bool (M.isTagged (M.prim p)))) := .isTagged (by simp [upd])
        simpa [M.isTagged_prim] using this
    · simp [upd]
    · simp [upd]
    · intro y hy; simp [upd, hy]
  | inr h =>
    obtain ⟨rfl, rfl, hr⟩ := h
    let ρ₁ : Store M := upd (upd ρ (.val x) (some (M.tag (M.prim p)))) (.flg x) (some (M.flag .normal))
    let ρ₂ : Store M := upd ρ₁ (.flg x) (some (M.flag .ret))
    let ρ₃ : Store M := upd ρ₂ (.val x) (some (M.prim p))
    refine ⟨ρ₃, ?_, ?_, ?_, ?_⟩
    · refine .seq hcall (.seq hfl ?_)
      rw [hr]
      have hx₁ : ρ₁ (.val x) = some (M.tag (M.prim p)) := by simp [ρ₁, upd]
      have ht : JEval M (.isTagged (.val x)) ρ₁ (M.prim (.bool true)) := by
        have := JEval.isTagged (M := M) hx₁
        simpa [M.isTagged_tag] using this
      have hx₂ : ρ₂ (.val x) = some (M.tag (M.prim p)) := by simp [ρ₂, ρ₁, upd]
      have hu : JEval M (.untag (.val x)) ρ₂ (M.prim p) := by
        have := JEval.untag (M := M) hx₂
        simpa [M.untag_tag] using this
      exact .iteT ht (.seq (.assign (.flagLit _)) (.assign hu))
    · simp [ρ₃]
    · simp [ρ₃, ρ₂, upd]
    · intro y hy; simp [ρ₃, ρ₂, ρ₁, upd, hy]

/-! ### Lemma 4.4 (Statement simulation) -/

theorem sim {ops : Ops} {s : Stmt} {env : Env} {st st' : State}
    (h : XExec ops s env st st') :
    ∀ (ρ : Store M), Rep M ρ env st →
      ∃ ρ', JExec M (trOps ops) (trStmt ops s env) ρ (.normal ρ') ∧
        Rep M ρ' (assem ops s env) st' := by
  induction h with
  | skip _ => intro ρ hrep; exact ⟨ρ, .skip, hrep⟩
  | @assign x e env st v hpre he _ =>
    intro ρ hrep
    have hgen : (∀ y, e ≠ .var y) →
        ∃ ρ', JExec M (trOps ops) (.assign (.val x) (trExpr env e)) ρ (.normal ρ') ∧
          Rep M ρ' (upd env x .empty) (upd st x (some v)) := by
      intro _
      refine ⟨_, .assign (expr_trans M hpre.models hpre hrep he), ?_⟩
      refine rep_assign M hrep ?_ (by simp) ?_
      · intro y hy; simp [upd, hy]
      · intro hne; simp [CTy.empty, CTy.isEmpty] at hne
    cases e with
    | var y =>
      simp only [eval] at he
      obtain ⟨hval, hflag⟩ := hrep y v he
      simp only [trStmt, assem, aesem]
      cases hy : (env y).isEmpty with
      | true =>
        refine ⟨_, by simpa using JExec.assign (.v hval), ?_⟩
        refine rep_assign M hrep ?_ (by simp) ?_
        · intro z hz; simp [upd, hz]
        · intro hne; rw [hy] at hne; cases hne
      | false =>
        obtain ⟨k, p, hv, hfl⟩ := hflag hy
        refine ⟨upd (upd ρ (.val x) (some (M.prim (payload v)))) (.flg x) (some (M.flag k)), ?_, ?_⟩
        · simp
          exact .seq (.assign (.v hval)) (.assign (.v (by simpa [upd] using hfl)))
        · refine rep_assign M hrep ?_ (by simp [upd]) ?_
          · intro z hz; simp [upd, hz]
          · intro _; exact ⟨k, p, hv, by simp [upd]⟩
    | prim p => simpa [trStmt, assem, aesem] using hgen (by intro y hy; cases hy)
    | binop f e₁ e₂ => simpa [trStmt, assem, aesem] using hgen (by intro y hy; cases hy)
    | chk c y => simpa [trStmt, assem, aesem] using hgen (by intro y hy; cases hy)
    | get y => simpa [trStmt, assem, aesem] using hgen (by intro y hy; cases hy)
    | not e => simpa [trStmt, assem, aesem] using hgen (by intro y hy; cases hy)
    | and e₁ e₂ => simpa [trStmt, assem, aesem] using hgen (by intro y hy; cases hy)
    | or e₁ e₂ => simpa [trStmt, assem, aesem] using hgen (by intro y hy; cases hy)
  | @call x f args env st o vs st₁ v hpre hf hargs hpar hbody hres hpost ih =>
    intro ρ hrep
    -- the callee starts from a store that represents its initial state
    obtain ⟨ws, hws, hentry⟩ :=
      pass_bind M hpre hrep hargs hpar (emptyJ M) emptyE emptyS (rep_empty M)
    -- its body, by the induction hypothesis, and its return
    obtain ⟨ρ₁, hb, hrep₁⟩ := ih _ hentry
    obtain ⟨out, hret, hout⟩ :=
      ret_correct M (trOps ops) hrep₁ hres (hbody.post o.res v hres)
    have hfun : trOps ops f = some (trOp ops o) := by simp [trOps, hf]
    have hrun : JExec M (trOps ops) (trOp ops o).body
        (bindJ M (trOp ops o).params ws (emptyJ M)) out := .seq hb hret
    -- the declared return type exactly types the result
    have hc : retTy ops f = tocomp o.ret := by simp [retTy, hf]
    have hexv : Exact (retTy ops f) v := by
      have := hpost x v (by simp)
      simpa [assem] using this
    simp only [trStmt, assem]
    cases v with
    | bare p =>
      have he : (retTy ops f).isEmpty = true := hexv
      simp only [OutMatches] at hout
      subst hout
      refine ⟨_, by simpa [trCall, he] using JExec.callRet hfun hws hrun, ?_⟩
      refine rep_assign M hrep ?_ (by simp [payload]) ?_
      · intro y hy; simp [upd, hy]
      · intro hne; rw [he] at hne; cases hne
    | comp k p =>
      have hmem : (retTy ops f).mem k = true := hexv
      have hne : (retTy ops f).isEmpty = false := CTy.not_isEmpty_of_mem hmem
      have hfin : ∀ ρ', ρ' (.val x) = some (M.prim p) → ρ' (.flg x) = some (M.flag k) →
          (∀ y, y ≠ x → ρ' (.val y) = ρ (.val y) ∧ ρ' (.flg y) = ρ (.flg y)) →
          Rep M ρ' (upd env x (retTy ops f)) (upd st x (some (.comp k p))) := by
        intro ρ' h₁ h₂ h₃
        exact rep_assign M hrep h₃ (by simpa [payload] using h₁) (fun _ => ⟨k, p, rfl, h₂⟩)
      cases k with
      | throw =>
        have ht : (retTy ops f).t = true := hmem
        simp only [OutMatches] at hout
        obtain ⟨ρt, rfl⟩ := hout
        let ρ₂ : Store M := upd ρ .exn (some (M.prim p))
        let ρ₃ : Store M := upd (upd ρ₂ (.val x) (some (M.prim p))) (.flg x) (some (M.flag .throw))
        refine ⟨ρ₃, ?_, hfin ρ₃ (by simp [ρ₃]) (by simp [ρ₃]) ?_⟩
        · simp only [trCall, hne, ht]
          refine .tryCatch (.seqThrow (.callThrow hfun hws hrun)) ?_
          exact .seq (.assign (.v (by simp [upd]))) (.assign (.flagLit _))
        · intro y hy; simp [ρ₃, ρ₂, upd, hy]
      | normal =>
        simp only [OutMatches] at hout
        subst hout
        obtain ⟨ρ', hex', h₁, h₂, h₃⟩ :=
          callBody_ok M (trOps ops) (c := retTy ops f) (env := env) (x := x) (k := .normal)
            (p := p) hfun hws hrun (.inl ⟨rfl, rfl⟩)
        refine ⟨ρ', ?_, hfin ρ' h₁ h₂ h₃⟩
        simp only [trCall, hne]
        cases ht : (retTy ops f).t with
        | true => simpa using JExec.tryNormal hex'
        | false => simpa using hex'
      | ret =>
        have hr : (retTy ops f).r = true := hmem
        simp only [OutMatches] at hout
        subst hout
        obtain ⟨ρ', hex', h₁, h₂, h₃⟩ :=
          callBody_ok M (trOps ops) (c := retTy ops f) (env := env) (x := x) (k := .ret)
            (p := p) hfun hws hrun (.inr ⟨rfl, rfl, hr⟩)
        refine ⟨ρ', ?_, hfin ρ' h₁ h₂ h₃⟩
        simp only [trCall, hne]
        cases ht : (retTy ops f).t with
        | true => simpa using JExec.tryNormal hex'
        | false => simpa using hex'
  | @mk x k y env st p hpre hy _ =>
    intro ρ hrep
    have hval := (hrep y _ hy).1
    refine ⟨upd (upd ρ (.val x) (some (M.prim p))) (.flg x) (some (M.flag k)), ?_, ?_⟩
    · exact .seq (.assign (.v (by simpa [payload] using hval))) (.assign (.flagLit _))
    · refine rep_assign M hrep ?_ (by simp [upd, payload]) ?_
      · intro z hz; simp [upd, hz]
      · intro _; exact ⟨k, p, rfl, by simp [upd]⟩
  | seq _ _ ih₁ ih₂ =>
    intro ρ hrep
    obtain ⟨ρ₁, h₁, hrep₁⟩ := ih₁ ρ hrep
    obtain ⟨ρ₂, h₂, hrep₂⟩ := ih₂ ρ₁ hrep₁
    exact ⟨ρ₂, .seq h₁ h₂, hrep₂⟩
  | @iteT e s₁ s₂ env st st' hpre he hbody hpost ih =>
    intro ρ hrep
    have hg := expr_trans M hpre.models hpre hrep he
    obtain ⟨ρ', h₁, hrep'⟩ := ih ρ (rep_anti M hrep (refine_reductive e true env))
    exact ⟨ρ', .iteT (by simpa [payload] using hg) h₁, rep_mono M hrep' hbody.post.models hpost⟩
  | @iteF e s₁ s₂ env st st' hpre he hbody hpost ih =>
    intro ρ hrep
    have hg := expr_trans M hpre.models hpre hrep he
    obtain ⟨ρ', h₁, hrep'⟩ := ih ρ (rep_anti M hrep (refine_reductive e false env))
    exact ⟨ρ', .iteF (by simpa [payload] using hg) h₁, rep_mono M hrep' hbody.post.models hpost⟩

/-! ### Theorem 4.5 (Correctness of the spec-to-JS translation) -/

/-- Running `⟦op⟧` from any entry store that represents `[x_i ↦ v_i]` under
`Γ₀` terminates, returning `p` when the result of `op` is `normal(p)` or a bare
`p`, throwing `p` when it is `throw(p)`, and returning the tagged `p` when it is
`return(p)`. -/
theorem trans_correct {ops : Ops} {o : Op} {vs : List Val} {st₁ : State} {v : Val}
    (hbody : XExec ops o.body (bindE o.params emptyE) (bindS o.params vs emptyS) st₁)
    (hres : st₁ o.res = some v)
    {ρ₀ : Store M} (hrep : Rep M ρ₀ (bindE o.params emptyE) (bindS o.params vs emptyS)) :
    ∃ out, JExec M (trOps ops) (trOp ops o).body ρ₀ out ∧ OutMatches M v out := by
  obtain ⟨ρ₁, hb, hrep₁⟩ := sim M hbody ρ₀ hrep
  obtain ⟨out, hret, hout⟩ := ret_correct M (trOps ops) hrep₁ hres (hbody.post o.res v hres)
  exact ⟨out, .seq hb hret, hout⟩

end

end Minipoly
