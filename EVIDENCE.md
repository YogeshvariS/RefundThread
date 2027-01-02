# 25 December 2026 | Day 1
- Understand and plan — see 63ca3da. The scenario is hypothetical. No user interviews yet.
- Build — Codex used local file editing and shell execution to implement a deterministic comparison. Integer paise avoid floating point subtraction. Manual structured entries isolate reconciliation from future OCR errors.
- Test — run node --test and node review.js. The example should show a 100000 paise difference. Tests cover ordering, split payments, missing proof, duplicates and invalid inputs.
- Model and effort settings were not independently visible. Record verified settings from the selector in future sessions.
- Next session — validate the problem, build a browser timeline and link each amount to a source. Review privacy before adding imports.

# 26 December 2026 | Day 2

## Restore the baseline and check monetary accuracy

- Read all six tracked files. At entry, local main and the GitHub main branch pointed at [999391a](https://github.com/YogeshvariS/RefundThread/commit/999391acf52f3dbc802ac6f5eee6db2aab125c73). GitHub reported public visibility. The handoff's two older objects resolve locally and have identical trees to 63ca3da and 6e171a7 respectively. The third commit refreshes the evidence reference. No history edits.
- Re-ran `node review.js` (499900 promised, 399900 credited, 100000 paise for review) and `node --test` (5 passed, 0 failed). These are Day 2 observations. The fixture only covers 10 and 15 December.
- Probed synthetic edge cases in Node. An unsafe sum and invalid leap day were rejected. A missing payment gave null. Different labels for one credit can double-count it. Extra currency and confirmation fields are ignored. The CLI expects pre-confirmed INR inputs.
- Reproduced a display defect with 9007199254740990 paise. Dividing by 100 before formatting printed INR 90071992547409.91 instead of INR 90071992547409.90. The first regression run had 6 passing and 1 failing. [Digit-based formatting](format-inr.js) preserves the sign and exact last two digits. The comparison function is unchanged.
- After the fix and invalid-input coverage, [tests](review.test.js) passed 8/8, demo unchanged. A separate Node loop matched BigInt quotient/remainder formatting in 40,000 comparisons (both signs, offsets 0–9999 from zero and inward from the largest safe integer). This was a local check, separate from the eight tests.

## Investigate the proposed product

- [Compared 13 offerings](docs/competitor-analysis.md) using organizer-independent public sources. RefundTrail and Numero cover partial refunds. TraceFolio links conflicts to sources. Pack Your Proof offers local packet assembly. Two Android apps already use ProofBox for related workflows. Recommend testing a different outward name and keeping the repository unchanged.
- [Proposed](docs/problem-statement.md) one order, a confirmed INR promise and evidence-linked posted credits with a reversible calculation and factual draft. Prefer manual correction over untested auto-confirmation. [Feasibility review](docs/research/technical-feasibility.md) separates vendor documentation from five proposed experiments.
- Manually selected synthetic confirmed inputs for [cards A, B and C](docs/research/buyer-cards.md). A Node assertion loop over `review` returned 100000, 60000 and null respectively. No automatic duplicate resolution or user validation implied. [Validation plan](docs/research/validation-plan.md) is ready, no participants yet.
- Local Markdown check of seven research files found 17 resolvable internal references, 42 distinct well-formed HTTPS URLs and consistent table widths. This check does not test external availability. Jagrik's policy and the extra Apple naming example relied on indexed text. Product claims, prices and privacy were not independently tested.

## Preserve the competition handoff

- Compared the published challenge page with the live organizer form using a read-only browser after public search could not open it. Recorded required fields, one evidence file up to 10 MB, and unresolved timing in docs/competition-checklist.md. No form entry, upload, outreach, deployment or push.
- Added PROJECT_CONTEXT.md, roadmap, daily log, model usage, capability matrix and internal 27/100 scorecard. The session identified the GPT‑6 family. Exact selector, effort and token counts were unavailable. No Day 1 settings or interaction times inferred.
- Updated AGENTS.md and README.md. Added ignore patterns and verified five sample paths with `git check-ignore`. Ignore rules do not protect already tracked files. Use synthetic material only.
- A terminal timeout interrupted reporting during handoff. Confirmed the daily log was saved and repeated the checks. A local Node scan of 17 Markdown files resolved 124 internal links, parsed 49 distinct HTTPS addresses, checked table widths and found no matches for basic email, home-path or key patterns. Linked GitHub commit IDs were ancestors of origin/main. This was a limited review, not a complete security audit.
- Final pre-commit checks included `node review.js` (INR 1000.00 for review), `node --test` (8 passed, 0 failed) and `git diff --check`. No browser product or persistent automation yet. Next step is an owner review of the narrower scope and a synthetic walkthrough.

# 26 December 2026 | Day 3 work started early

- The owner confirmed 24 December 2026 workshop attendance and approved the focused one-order MVP. Rechecked the [challenge](https://www.geeksforgeeks.org/build-with-codex-access-code#challenge). One calendar month points to 24 January 2027. The exact cutoff remains open. Keep 20 January as the internal target.
- Selected [RefundThread](docs/research/naming.md) provisionally for the local documents. The name signals a refund and the connection between sources. The owner was open to changing the name. No approval to rename a remote or publish was inferred. No registry clearance or participant preference established.
- Demonstrated B and C from the [synthetic cards](docs/research/buyer-cards.md). B2 and B4 describe B18 once. Against B5, 320000 − 260000 = 60000 paise for review. B1 reports initiation only. C2 confirms 180000 paise promised, C3 reports initiation, and the difference stays unknown. Codex provided both answers. No measured owner performance or customer feedback.
- Created an unbranded [volunteer exercise](output/pdf/shopping-exercise.pdf). Verified all five A records and three C records against the source cards by text extraction. Inspected both rendered pages for layout and rupee glyphs. This is research material, not an application PDF export. Updated the [facilitator guide](docs/research/validation-plan.md). Rechecked the CLI (INR 1000.00) and tests (8 passed, 0 failed).

## 26 December 2026 · Day 3 continuation · plan the review flow

- The owner deferred the volunteer exercise to tomorrow and requested a local commit. No results were supplied. Started the next planning milestone early, without treating the guided rehearsal as validation.
- Replayed Card A through the original calculator with A1 and A4 as individual inputs. It counted 799800 paise for one 399900 paise posting, giving −299900 paise. Distinct source labels alone cannot decide transfer identity.
- Defined the [acceptance checks](docs/PRD.md), [case model](docs/data-model.md) and [local boundaries](docs/architecture.md). Require an explicit link decision and keep both citations. Show missing proof and conflicts before arithmetic.
- Rendered and inspected the [architecture](docs/architecture.svg) and [desktop and mobile sketches](docs/wireframes.svg). The temporary preview path was inaccessible to the viewer. Rendering in memory worked. These are static design reviews, not browser tests. Baseline demo still printed INR 1000.00 for review. Baseline `node --test` passed 8/8.

## 26 December 2026 · Day 3 continuation · check duplicate credits

- Implemented the [case adapter](src/domain/review-case.js) against the rules in planning commit `c3cabb7`. The [shared calculator](src/domain/reconcile.js) keeps the original CLI contract and explicitly requires a string date. The adapter requires a status, currency and resolvable citations. Only confirmed promise and refund events reach the sum.
- [Case demo](demo.js) simulates explicit linking for A1/A4 and B2/B4. Both records stay cited. `node demo.js` withheld the initial totals, then showed differences of INR 1000.00 and INR 600.00 respectively. C showed “Payment confirmation missing” and no numeric balance. `node review.js` still showed INR 1000.00.
- After 23 passing tests, manual probes found that different references could reuse the same citation and a surviving event could retain a reference from a deleted record. Added both regressions. `node --test --test-reporter=spec` produced 23 passed and 2 failed. Held shared locations for review and cleared the reference on partial source deletion. Retest passed 25/25.
- Added an [ordering regression](tests/review-case.test.js) after checking all 246 permutations of A/B/C and 480 explicit link selections across A and B. Final `node --test` passed 26/26, zero failed. JSON round trips only. No browser storage, file deletion or bank verification tested. Duplicate detection uses references, shared source locations and same-day amount matches when a reference is absent. Inconsistent records can evade these checks.

## 28 December 2026 · Day 4 · RefundThread

- The owner finalized [RefundThread](docs/research/naming.md). Renamed the existing [GitHub repository](https://github.com/YogeshvariS/RefundThread) and updated the local `origin`. GitHub reported the same repository ID, public visibility and default branch. Both ends of `main` pointed to [af8958a](https://github.com/YogeshvariS/RefundThread/commit/af8958af0d6d6210353584a78d09c046e5db6c1b) before the documentation update.
- Windows locked the original project folder. A partial PowerShell move of Git metadata was reversed and checked with `git fsck`. Moved the checkout into RefundThread with no overwrites, then matched all 280 file and directory entries, the working changes and all nine original commit IDs. `git fsck --full --no-dangling` passed again. The original ProofBox folder was empty and still in use.
- Ran `node --test` from RefundThread. All 26 tests passed. `node review.js` and `node demo.js` preserved the expected results, including the unknown difference for C. Checked local Markdown links and the target hashes of GitHub commit links. No history rewrite, visibility change or new buyer data.

## 28 December 2026 · Day 4 continuation · investigation feasibility

- Recovered the [published baseline](https://github.com/YogeshvariS/RefundThread/commit/d735415b9d42f885c887b22a02f12b70dfadae5d). GitHub and clean local main matched at ten commits, 35 tracked files. Git integrity passed. Both CLI examples and all 26 existing tests passed. The earlier handoff described three commits and five tests.
- Rechecked the [name](docs/research/naming-research.md) and [14 alternatives](docs/research/competitor-analysis.md). ClaimThread overlaps with local dispute packets. Agensi overlaps with matching and drafts. Prioritize a correction that buyers can follow. Mapped the [four features](docs/research/signature-features.md) and prepared [interview questions](docs/research/problem-validation.md). No participants, product trials or clearance claims.
- The [four added experiments](tests/investigation-feasibility.test.js) passed, including a copied ₹600 posting that changed ₹1,000 to ₹400 and left the original unchanged. Full run 30 passed, zero failed. Extra fields for order and destination are ignored by the existing one-order API. Reference punctuation can mask duplicates. Block unreviewed imports until those boundaries are tested.
- The [PDF probe](experiments/read-handout.cjs) initially failed on a Windows font path. Corrected its trailing separator and reran. The text layer retained 8/8 exact rupee amounts. English OCR retained 0/8 exact amounts including the currency glyph at each of two crop sizes. [Results and limitations](docs/research/technical-feasibility.md) separate numeric tokens from full amounts. Keep manual entry available. No product dependency or browser implementation added.

## 29 December 2026 · Day 5 · research handoff

- Confirmed GitHub main and local main at [d735415](https://github.com/YogeshvariS/RefundThread/commit/d735415b9d42f885c887b22a02f12b70dfadae5d). Reviewed the research in local commit `34581c6` and the pending documentation. Reconstructed the [Understand record](codex-evidence/01-understand.md) and [daily report](codex-evidence/daily-log.md) on 29 December.
- With Node 26.15.0, `node review.js` produced INR 1000.00. `node demo.js` withheld ambiguous totals, then produced INR 1000.00 and INR 600.00 after simulated decisions. C lacked payment confirmation. `node --test` passed 30/30 with zero failures.
- Four local links pointed to the missing stage summary. The [two walkthroughs](docs/user-flows.md) now distinguish E07 from full settlement. No new OCR benchmark, buyer observation, browser test or deployment. The [trial criteria](codex-evidence/01-understand.md#first-browser-trial-after-owner-review) remain proposed.
- Checked 315 local link occurrences across 27 staged Markdown documents, including six heading targets. Checked 20 GitHub commit links against local history. No broken targets remained. Reviewed the 14 staged paths and added text, checked both Git identities for GitHub noreply addresses and ran `git diff --cached --check`. No whitespace issues found. External page availability was outside this check.

## 29 December 2026 · Day 6 milestone · browser trial

- The owner approved the proposed architecture. Built [four synthetic cases](web/model.ts), a [source panel](web/Panel.tsx), a [review workspace](web/Thread.tsx) and [local persistence](web/storage.ts). The trial uses the actual CLI engine. Both CLI demos retained their expected behaviour and 30/30 Node tests passed.
- [Playwright checks](e2e/trial.spec.ts) ran against both development and production in Chrome. First run 14/16. Corrected the denial test's restore step and got 16/16. Added four passing keyboard and exact-money checks, for ten scenarios per build. [Evidence and screenshots](codex-evidence/02-browser-trial.md) describe coverage and limitations.
- [Local automation](package.json) runs with `npm run check`. No hosted CI or release. Runtime observations concern bundled fictional sources, desktop Chrome and emulated viewport sizes. No physical phone, consumer data or new buyer findings.

## 30 December 2026 · Day 7 milestone · manual case management

- Confirmed public main and local main matched at [a482a17](https://github.com/YogeshvariS/RefundThread/commit/a482a17320fcbb8cfe421d8e4ceca573e008a552). Built the [manual workspace](web/ManualWorkspace.tsx), [dashboard](web/Dashboard.tsx), [review forms](web/CaseForms.tsx) and [separate IndexedDB store](web/case-store.ts). No new dependencies.
- Ran `npm run check` with Node 26.15.0 and npm 11.21.3. All 30 Node tests and 30 Chrome checks passed, zero failures. TypeScript and the production build passed. Vite retained the two Lucide client-directive warnings from Day 6.
- [Five new scenarios per build](e2e/manual.spec.ts) cover an order from scratch, exact paise, references and destination checks, search and lifecycle actions, a competing tab and quota recovery. The [Day 7 report](codex-evidence/03-manual-cases.md) includes synthetic screenshots and limitations. No external buyer contact or release.

## 31 December 2026 · Day 8 milestone · evidence review

- Confirmed GitHub main at [3a700d4](https://github.com/YogeshvariS/RefundThread/commit/3a700d4fcc0312e09c284f84115ff098e459f407). Built the next milestone on the local `feat/evidence-review` branch. The owner is managing buyer validation separately.
- Added [promise decisions and a checklist](web/Checklist.tsx), [reviewed payment linking](web/CaseForms.tsx) and [local previews](web/FilePanel.tsx). Kept original file bytes out of the case list and the message. Upgraded older orders with indexes for duplicate checks.
- [Evidence and screenshots](codex-evidence/04-evidence-review.md) cover a ₹600 difference, the change to ₹400 after a corrected promise, and a linked payment that counts once. [Browser tests](e2e/manual.spec.ts) check source edits and removal, PDF pages, image limits, storage rollback and access across 100 orders. The final run passed 30/30 Node tests, the type check, the build and 42/42 browser checks across two builds. No external buyer contact or deployment.

## 1 January 2027 · Day 9 milestone · selected-page PDF review

- Confirmed GitHub main at [615abe0](https://github.com/YogeshvariS/RefundThread/commit/615abe06269f10f0616747621eecd6b608704e5e). Continued the existing local PDF draft. The [walkthrough](README.md#read-a-digital-pdf) demonstrates line highlights and explicit buyer confirmation using fictional material.
- [Day 9 report](codex-evidence/05-pdf-suggestions.md) covers correction, cancellation, stale saves, linked sources and fallback. [New tests](e2e/pdf.spec.ts) exercise document parsing and both builds. After the fixes, all 30 Node tests and 58 Playwright checks passed with zero failures. Type-checking and the production build passed.
- The owner is handling buyer validation separately. No deployment, submission or buyer contact.

## 2 January 2027 · Day 10 milestone · mixed refund review

- Added [reviewed refund terms](web/settlement.ts), [structured PDF layouts](web/pdf-layout.ts) and [payment checks](web/payment.ts). A [fictional practice case](README.md#check-a-mixed-refund) produces ₹2,600 cash expected, ₹2,200 posted and ₹400 to clarify.
- The [Day 10 report](codex-evidence/06-mixed-refunds.md) records a merged balance and reference, cancellation problems and a corrected test expectation. The final `npm run check` passed all 30 Node tests, type-checking, the production build and all 74 Playwright checks.
- GitHub main verified at Day 9. Day 10 remains local. No buyer contact, submission or deployment.
