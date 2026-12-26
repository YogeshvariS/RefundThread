# 25 December 2026 | Day 1
- Understand and plan — see 63ca3da. The scenario is hypothetical. No user interviews yet.
- Build — Codex used local file editing and shell execution to implement a deterministic comparison. Integer paise avoid floating point subtraction. Manual structured entries isolate reconciliation from future OCR errors.
- Test — run node --test and node review.js. The example should show a 100000 paise difference. Tests cover ordering, split payments, missing proof, duplicates and invalid inputs.
- Model and effort settings were not independently visible. Record verified settings from the selector in future sessions.
- Next session — validate the problem, build a browser timeline and link each amount to a source. Review privacy before adding imports.

# 26 December 2026 | Day 2

## Restore the baseline and check monetary accuracy

- Read all six tracked files. At entry, local main and the GitHub main branch pointed at [999391a](https://github.com/YogeshvariS/ProofBox/commit/999391acf52f3dbc802ac6f5eee6db2aab125c73). GitHub reported public visibility. The handoff's two older objects resolve locally and have identical trees to 63ca3da and 6e171a7 respectively. The third commit refreshes the evidence reference. No history edits.
- Re-ran `node review.js` (499900 promised, 399900 credited, 100000 paise for review) and `node --test` (5 passed, 0 failed). These are Day 2 observations. The fixture only covers 10 and 15 December.
- Probed synthetic edge cases in Node. An unsafe sum and invalid leap day were rejected. A missing payment gave null. Different labels for one credit can double-count it. Extra currency and confirmation fields are ignored. The CLI expects pre-confirmed INR inputs.
- Reproduced a display defect with 9007199254740990 paise. Dividing by 100 before formatting printed INR 90071992547409.91 instead of INR 90071992547409.90. The first regression run had 6 passing and 1 failing. [Digit-based formatting](format-inr.js) preserves the sign and exact last two digits. The comparison function is unchanged.
- After the fix and invalid-input coverage, [tests](review.test.js) passed 8/8, demo unchanged. A separate Node loop matched BigInt quotient/remainder formatting in 40,000 comparisons (both signs, offsets 0–9999 from zero and inward from the largest safe integer). This was a local check, separate from the eight tests.

## Investigate the proposed product

- [Compared 13 offerings](docs/competitor-analysis.md) using organizer-independent public sources. RefundTrail and Numero cover partial refunds. TraceFolio links conflicts to sources. Pack Your Proof offers local packet assembly. Two Android apps already use ProofBox for related workflows. Recommend testing a different outward name and keeping the repository unchanged.
- [Proposed](docs/problem-statement.md) one order, a confirmed INR promise and evidence-linked posted credits with a reversible calculation and factual draft. Prefer manual correction over untested auto-confirmation. [Feasibility review](docs/research/technical-feasibility.md) separates vendor documentation from five proposed experiments.
- Manually selected synthetic confirmed inputs for [cards A, B and C](docs/research/buyer-cards.md). A Node assertion loop over `review` returned 100000, 60000 and null respectively. No automatic duplicate resolution or user validation implied. [Validation plan](docs/research/validation-plan.md) is ready, no participants yet.
- Local Markdown check of seven research files found 17 resolvable internal references, 42 distinct well-formed HTTPS URLs and consistent table widths. This check does not test external availability. Jagrik's policy and the extra Apple naming example relied on indexed text. Product claims, prices and privacy were not independently tested.
