# Lean 4 mechanization of the technical report

Checks the definitions, lemmas and theorems of Sections 2-4 of `../report.tex`
(Lean 4.37.1, core library only, no Mathlib).

    lake build

There is no `sorry` and no `axiom`. The main theorems depend only on the
standard axioms `propext`, `Classical.choice` and `Quot.sound`.

| Report | Lean | File |
|---|---|---|
| Core language, `⟦e⟧`, `⟦s⟧`, `⟦op⟧` (Sec. 2) | `Expr`, `Stmt`, `Op`, `eval`, `SExec`, `OExec` | `Core.lean` |
| `v : τ` | `HasType` | `Core.lean` |
| Completion types, `γ`, `Γ ⊨ σ` (Sec. 3.1) | `CTy`, `Gamma`, `Models` | `Core.lean`, `Analysis.lean` |
| Facts (1) (2) (3) about `γ` | `gamma_mono`, `gamma_meet`, `gamma_diff` | `Analysis.lean` |
| `α`, `refine`, abstract semantics (Sec. 3.2) | `tocomp`, `refine`, `aesem`, `assem` | `Analysis.lean` |
| Lemma 3.1 (monotonicity of ⊨) | `models_mono` | `Analysis.lean` |
| Lemma 3.2 (abstraction of types) | `absty`, `absty_kind` | `Analysis.lean` |
| Lemma 3.3 (abstract expression semantics) | `expr_sound` | `Analysis.lean` |
| Lemma 3.4 (soundness of `refine`) | `refine_sound` | `Analysis.lean` |
| Lemma 3.5 (`refine` is reductive) | `refine_reductive` | `Analysis.lean` |
| Sound type annotations | `AnnSound` (hypothesis) | `Analysis.lean` |
| Theorem 3.6 (soundness) | `soundness` | `Analysis.lean` |
| Corollary 3.7 (completions are tracked) | `kinds_tracked` | `Analysis.lean` |
| Target JavaScript and its semantics | `JExpr`, `JStmt`, `JEval`, `JExec` | `JS.lean` |
| Assumption 2 (tags are fresh) | fields of `JSModel` | `JS.lean` |
| (not in the report) the target semantics is deterministic | `JEval.det`, `JExec.det` | `JS.lean` |
| `⟦-⟧`, `pass`, `⟦return x⟧` (Sec. 4.2-4.4) | `trExpr`, `trStmt`, `trCall`, `passA`, `passP`, `trRet`, `trOp` | `Translation.lean` |
| "exactly types" | `Exact`, `exact_iff` | `Correctness.lean` |
| Assumption 1 (completions and bare values do not mix) | `XExec` (a run in which it holds) | `Correctness.lean` |
| `ρ ▷_Γ σ` | `Rep` | `Correctness.lean` |
| Lemma 4.1 (expression translation) | `expr_trans` | `Correctness.lean` |
| Lemma 4.2 (calling convention) | `conv`, `pass_bind` | `Correctness.lean` |
| Lemma 4.3 (i), (ii) | `rep_anti`, `rep_mono` | `Correctness.lean` |
| Lemma 4.4 (statement simulation) | `sim` | `Correctness.lean` |
| Theorem 4.5 (correctness) | `trans_correct`, with `ret_correct`, `callBody_ok` | `Correctness.lean` |
| Theorem 4.5 from the weaker assumption | `WXExec.strengthen`, `trans_correct_weak` | `Weak.lean` |
| The hypotheses are satisfiable | `Example.model`, `Example.run`, `Example.translated_run` | `Example.lean` |

Not covered: the paragraph "Flags of a single kind" (constant folding of
flags), and Section 5 (what applying the translation to ECMA-262 adds).

## How the assumptions are stated

* Assumption 1 speaks of "every reachable state". Here it is a property of a
  run: `XExec` is the big-step semantics with the extra premises that the
  analysis result exactly types the state before and after every statement the
  run executes (in callees too), and that every argument is exactly typed by
  the completion type of its parameter's declared type. `XExec.toSExec` shows
  that such a run is a run of the semantics of Section 2.
* Assumption 2 is the record `JSModel`: any type of JavaScript values with
  `tag`, `untag`, `isTagged` satisfying the three equations. The functions are
  total, which is "none of the three throws".
* The mutual induction of Lemma 4.4 and Theorem 4.5 on derivation height is the
  induction on `XExec`, whose `call` rule contains the run of the callee.

## What the mechanization found in the report

No lemma or theorem is false. Four statements should be corrected.

1. **"Exactly types" and the remark after Assumption 1 disagree.** The
   definition includes `kindof(v) ∈ c`, but the remark says exactness "says
   nothing beyond soundness about which completion kind a variable holds".
   With the definition as written, Assumption 1 alone implies `Γ ⊨ σ` at every
   reachable state, and Theorem 4.5 needs neither Theorem 3.6, Corollary 3.7
   nor sound annotations (`trans_correct` has no such hypothesis). The remark
   describes the weaker definition (`c = ∅` iff `v` is bare), which suffices
   together with sound annotations (`trans_correct_weak`). Fix: define exact
   typing as "`c = ∅` iff `v` is bare".
2. **Lemma 4.3 (ii) has a hypothesis it does not use**: `Γ ⊑ Γ'`
   (`rep_mono` is proved without it).
3. **Distinctness of the flag constants and injectivity of primitives** are
   used only for the determinism of the target (`JExec.det`), not for
   Lemma 4.4 or Theorem 4.5. The report states neither determinism nor why the
   constants must be distinct; "terminates, returning p" is the only behavior
   only because the target is deterministic.
4. **`pass` on parameters.** The report expands the parameter list by
   `Γ₀(x_i)`; `passP` uses `α(τ_i)`. They agree when parameter names are
   distinct, which the report assumes silently. With `α(τ_i)` the theorem
   holds without that assumption.

## Modeling choices

* A check or `get` on an undefined variable is undefined.
* A binary operator is a total function on primitives.
* `catch (e)` binds a variable `e` that is not a program variable.
* The second case of `⟦k? x⟧` is written `Γ(x) \ K_k = ∅`; after the first
  case this is `∅ ≠ Γ(x) ⊑ K_k`.
* Where the untagging line is absent the translation has `;` in its place.
