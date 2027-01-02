# Daily development log

Use this as an index into [EVIDENCE.md](../EVIDENCE.md), [model observations](model-usage.md), [capability evidence](capability-matrix.md) and the [internal scorecard](scorecard.md). Dates and Git times below are local to the project, UTC+05:30. No private prompts or transcripts are stored.

## 25 December 2026 · Day 1 · reconstructed on Day 2

**Objective and constraints.** Investigate whether a buyer can trace an apparent refund difference using only dated synthetic records. The original prompt, task timings, exact model, effort, tokens and human review details are unavailable. This summary is based on tracked content and current history.

| Time and reachable commit | Stage and verifiable work |
| --- | --- |
| 20:35:57 · [63ca3da](https://github.com/YogeshvariS/RefundThread/commit/63ca3dad1c7c176351ccd2c146e5e0356ee553dc) | Understand, Plan. README and AGENTS defined the hypothetical problem and privacy boundaries. |
| 20:37:33 · [6e171a7](https://github.com/YogeshvariS/RefundThread/commit/6e171a7106dd1253622db77ab24eeea1e50b76e9) | Build, Test, Document. Added review.js, review.test.js, example.json and EVIDENCE.md. Updated README. Manual inputs kept OCR uncertainty separate from integer reconciliation. |
| 21:21:38 · [999391a](https://github.com/YogeshvariS/RefundThread/commit/999391acf52f3dbc802ac6f5eee6db2aab125c73) | Document. Updated the evidence reference after email anonymization, per commit subject. |

Five test definitions and the demo commands exist. The original log states expected output. The handoff reports success, but the independently observed run belongs to Day 2. No interviews or browser release established.

## 26 December 2026 · Day 2

**Owner direction, summarized.** Restore the baseline, keep work local, verify requirements, investigate substitutes and feasibility, and review positioning before a full UI. The owner supplied the scenario, provisional dates and privacy constraints. No new human validation or product approval recorded.

### Audit, Review, Build and Test

- Windows with PowerShell 7.7.0, Node v26.15.0, npm 11.21.3, Git 2.56.1.windows.2 and Python 3.15.3. All six baseline files read. Local main clean and matched origin/main at 999391a. GitHub read-only metadata showed a public repository with the same main revision.
- `git log --all --stat`, `git show -s --format="%h %P %T %aI %s" 397aa0e 63ca3da d953765 6e171a7`, `git branch --all --contains` for both older IDs and `git diff --exit-code` for each pair verified the two handoff objects. No current branch contained those old IDs. Each pair had identical tree IDs. `git fsck --no-reflogs --no-dangling` printed no diagnostics. Preserve reachable history and use the current links above.
- `node review.js` showed INR 4999.00 promised, INR 3999.00 received and INR 1000.00 for review. `node --test` passed 5/5 at baseline. Only two dated money records exist. There is no six-event case, document viewer or confirmation UI.
- In-memory probes found that different labels on identical credits yield −299900 paise for the example. A pre-promise date and extra currency or confirmation fields did not block calculation. Only supply pre-reviewed inputs. Add validation before any import.
- Found a display rounding error near the safe integer limit. First regression run was **6 passed, 1 failed**. Replaced decimal division with [exact digit formatting](../format-inr.js), connected it to [CLI output](../review.js) and added [coverage](../review.test.js) for precision, negative differences and invalid values. Retest **8 passed, 0 failed** and 40,000 separate BigInt comparisons matched. No comparison API change. [Findings](../EVIDENCE.md) recorded. Local commit `abc9017` at 13:46:59. Rubric focus on engineering craft, lifecycle and capability fit.

### Understand and early Plan

- Reviewed government data, vendor pages, policies, developer listings and library docs. [13-product matrix](../docs/competitor-analysis.md) shows real overlap with trackers and document tools. Proposed a [source-by-source refund explanation](../docs/problem-statement.md) for [online buyers](../docs/personas.md). Avoid treating a generic AI letter or local storage alone as the differentiator. Keep the repository name until an outward name is chosen.
- Created [cards](../docs/research/buyer-cards.md), [protocol](../docs/research/validation-plan.md), [success criteria](../docs/success-criteria.md) and [technical experiments](../docs/research/technical-feasibility.md). A Node assertion loop on manually selected inputs passed A3/A4, B5/B2 and C2 with differences 100000, 60000 and null. This is an answer-key check only. No field study, benchmark or trial.
- Seven research documents passed local Markdown checks. `node --test` passed 8/8 before local commit `2a5418b` at 13:54:23 including the evidence update. Rubric focus on originality, lifecycle and capability fit.

### Document and handoff

- Public research access to the submission form failed. Read the form in the browser without entering data and updated [competition requirements](../docs/competition-checklist.md), including one file up to 10 MB. The exact workshop and cutoff remain unresolved. No submission, screenshot, deployment, publication or push.
- Added [project context](../PROJECT_CONTEXT.md), [roadmap](../docs/roadmap.md), this log, [model usage](model-usage.md), [capabilities](capability-matrix.md), [scorecard](scorecard.md) and [.gitignore](../.gitignore). Updated [instructions](../AGENTS.md), [README](../README.md) and [evidence](../EVIDENCE.md). Check the introducing commit with `git log -1 --diff-filter=A --format="%h %cI %s" -- PROJECT_CONTEXT.md`. Use `git show abc9017` and `git show 2a5418b` for the earlier local changes. Avoid public links to unpushed commits.
- Rubric focus on lifecycle and model discipline. Internal readiness baseline **27/100**. Runtime reports GPT‑6 family. Exact selector, effort and task usage unavailable. The recommendations in [model usage](model-usage.md) are separate.
- On the planned research day. Next session should confirm attendance, decide whether to focus on one-order refunds and test a different outward name, then rehearse the buyer task and model source corrections. No external actions authorized. Public release, automation runs, direct browser tests and final evidence upload remain open.

## 26 December 2026 · Day 3 work started early

**Understand, Plan and Document.** The owner confirmed workshop attendance on 24 December, accepted the single-order scope and invited guidance on validation and a professional name. Updated [context](../PROJECT_CONTEXT.md), [problem](../docs/problem-statement.md), [schedule](../docs/roadmap.md) and [checklist](../docs/competition-checklist.md). Kept the actual session date.

- Reviewed naming collisions and spelling variants. Codex chose [RefundThread](../docs/research/naming.md) as a provisional title for local materials and the [README](../README.md). KitnaWapas is the comparison option. ProofBox remains the repository name. No remote change.
- Guided the owner through keyboard and lamp examples. Codex supplied the responses. Neither example counts as an independent attempt. No external participant, timing or name preference data collected. Prepared a [two-page exercise](../output/pdf/shopping-exercise.pdf) and [script](../docs/research/validation-plan.md) for a consenting volunteer.
- ReportLab generated the handout from the synthetic cards, pypdf verified eight source records, and both pages were rendered with pdftoppm and inspected. Document editing required retries for quoted punctuation and newline matching. No product code changed. Demo returned 100000 paise for review, tests passed 8/8. Find the local commit with `git log -1 --diff-filter=A --format="%h %cI %s" -- docs/research/naming.md`.
- [Model record](model-usage.md) and [capability matrix](capability-matrix.md) updated. [Internal estimate](scorecard.md) remains 27/100. The additional preparation supports lifecycle coverage and problem research. The next evidence should be anonymous buyer observations. Begin with one volunteer using A, then C, and test names afterwards.

### 26 December 2026 · Day 3 continuation · Plan, Build, Test, Review and Document

The owner deferred the exercise until 27 December and requested continued local work and Git history. No volunteer data received. Started reversible planning and a deterministic implementation of the highest-risk calculation before UI work.

- Planning commit `c3cabb7` added [requirements](../docs/PRD.md), [wireframes and journey](../docs/user-flows.md), [data model](../docs/data-model.md) and [architecture](../docs/architecture.md). Both static diagrams were rendered and checked. Desktop and mobile behaviour are untested.
- Implemented [case review](../src/domain/review-case.js) and a [CLI replay](../demo.js) with [synthetic cases](../examples/buyer-cases.js). Identical source locations and removal of the only evidence for a transfer reference failed dedicated regression tests. See [failures and fixes](../EVIDENCE.md). Run `git log -1 --diff-filter=A --format="%h %cI %s" -- demo.js` to locate this commit.
- Original demo unchanged at INR 1000.00. New demo produced INR 1000.00, INR 600.00 and an unknown difference. `node --test` passed 26/26. No new dependencies. Checked local documentation links and Git diffs. No push.
- [Model record](model-usage.md) separates recommended high effort from unavailable selector metadata. [Internal score](scorecard.md) increased from 27 to 30. Two lifecycle points for a traceable plan and review, one craft point for tested source identity handling. No change for user validation or shipping.
- Next, review aggregate volunteer results when available. Test the sketches against confusion points and try a small browser integration before selecting packages. The 20 January internal target is unchanged.

## 28 December 2026 · Day 4 · Review and Document

The owner finalized [RefundThread](../docs/research/naming.md). Renamed the GitHub repository and moved the checkout, including its Git history, to the matching folder. [Verification and recovery details](../EVIDENCE.md) cover the Windows folder lock, all nine original commits, the 26 passing tests and both demos. The [score](scorecard.md) stays at 30/100. The next product priority is still the [unbranded buyer exercise](../docs/research/validation-plan.md).

### 28 December 2026 · Day 4 research continuation · reconstructed on 29 December 2026

The earlier log stopped at the rename. Local commit `34581c6` and [recorded runs](../EVIDENCE.md) document the subsequent investigation.

- Compared [14 alternatives](../docs/research/competitor-analysis.md), checked name overlap, defined [four linked features](../docs/research/signature-features.md) and prepared an [interview guide](../docs/research/problem-validation.md). No independent buyer sessions.
- Added [four scenario tests](../tests/investigation-feasibility.test.js). All 30 tests passed. The copied case supported a ₹600 change from ₹1,000 to ₹400. Order, destination and reference ambiguity still need checks before import.
- After correcting a Windows font path, the [PDF experiment](../docs/research/technical-feasibility.md) recovered 8/8 exact amounts from text and 0/8 with the rupee glyph from English OCR at either size. Favor manual confirmation. No browser or export result was measured.

## 29 December 2026 · Day 5 · Understand, Plan, Review and Document

Completed the interrupted research record and prepared the [Day 5 decision brief](01-understand.md#day-5-decision-brief). GitHub main and local main matched at `d735415` on inspection. Kept the research branch local.

- Restored the missing stage summary referenced by four documents. Separated the ₹600 partial posting from the ₹1,000 settlement in the [requirements](../docs/PRD.md) and [walkthroughs](../docs/user-flows.md). Updated the [roadmap](../docs/roadmap.md), checklist, project overview and evidence indexes.
- Replayed both demos and ran all 30 Node tests with zero failures. See [verification and limits](../EVIDENCE.md), [capabilities](capability-matrix.md) and [model record](model-usage.md). The [internal estimate](scorecard.md) stays at 30/100. Documentation recovery adds no measured buyer or browser result.
- Next, review the proposed single-order browser trial with the owner. The owner can facilitate A and C separately when a volunteer is available. The internal target is 20 January 2027.

Find the handoff commit with `git log -1 --diff-filter=A --format="%h %cI %s" -- codex-evidence/01-understand.md`.

## 29 December 2026 · Day 6 milestone · Build, Test, Review, Automate and Document

The owner approved the architecture and took responsibility for buyer validation. Started the next milestone on 29 December, before its planned calendar slot. The 20 January 2027 target remains 22 calendar days away.

- Built the [React workspace](../web/main.tsx) on a local feature branch from `23b2c51`. It shares the CLI engine, supports corrections and duplicate review, isolates the E07 preview, saves cases in IndexedDB and exports a cited text message. Manual entry for new orders and PDF reports are still outstanding.
- [Trial and retests](02-browser-trial.md) cover 30 passing Node tests and ten browser cases per build. Initial denial simulation failed twice, then passed after restoring Chrome's original property. [Model record](model-usage.md) and [capability matrix](capability-matrix.md) updated.
- [Internal estimate](scorecard.md) rose from 30 to 37. Added three lifecycle points for a repeatable local test and retest, two capability points for real browser checks and storage failure simulation, and two craft points for working source corrections and preview isolation. No increase for model settings, originality or buyer evidence.
- Next, verify the single-order manual entry path, identity checks and real phone usability. Keep the prototype local. Find this milestone with `git log -1 --diff-filter=A --format="%h %cI %s" -- codex-evidence/02-browser-trial.md`.

## 30 December 2026 · Day 7 milestone · Build, Review, Test, Automate and Document

The owner requested manual case creation and management and kept buyer validation separate. The internal target is 20 January 2027, 21 calendar days away.

- Added [My cases](../web/Dashboard.tsx), [manual records](../web/manual.ts), a review step before saving and local management by order. Reused the existing demo calculator. Manual citation labels and record locations come from the buyer. The directory and demo stores are separate.
- The [full check](../package.json) passed 30/30 Node tests, type-checking, the production build and 30/30 browser checks. [Day 7 evidence](03-manual-cases.md) covers exact paise, duplicate references, source removal, stale tabs and storage quota recovery. Checked desktop and 360 px layouts with fictional data. No physical phone or independent buyer session.
- [Internal estimate](scorecard.md) moved from 37 to 40. Added one lifecycle point for an order from creation through deletion, one capability point for automated multi-case testing and one craft point for the working manual workflow. No change for model settings or buyer evidence. See the [model record](model-usage.md) and [capability matrix](capability-matrix.md).
- Next, review transfer identity and competing promises, then add bounded evidence previews. Keep new work local pending authorization. Locate the commit with `git log -1 --diff-filter=A --format="%h %cI %s" -- codex-evidence/03-manual-cases.md`.

## 31 December 2026 · Day 8 milestone · Build, Review, Test, Automate and Document

The owner asked for the next feature and optimization. Main matched the published [Day 7 commit](https://github.com/YogeshvariS/RefundThread/commit/3a700d4fcc0312e09c284f84115ff098e459f407). The internal target is 20 January 2027, 20 calendar days away. The organizer cutoff remains unconfirmed.

- Implemented a choice with a reason for competing promises, explicit two-source payment review, a checklist and bounded local attachments. Added indexed order checks, one-order reads and reusable review results. Inspected the desktop and 360 px layouts, then improved document zoom. See the [report and screens](04-evidence-review.md).
- The first browser run exposed a redundant hidden source and a missed storage warning. After the comparison fix and a fresh run on unchanged app code, 30/30 Node tests and 42/42 browser checks passed with zero failures. Type-checking, the production build and both CLI examples also passed. See the [capability matrix](capability-matrix.md) and [model record](model-usage.md).
- The [internal estimate](scorecard.md) moved from 40 to 42. Added one lifecycle point for a reproducible local file workflow through deletion and one craft point for tested conflict decisions and transactional recovery. No change for buyer evidence, capability breadth or model settings.
- Next, suggest text from one selected PDF page and keep the exact supporting excerpt available for correction. The owner handles independent validation. Locate this milestone with `git log -1 --diff-filter=A --format="%h %cI %s" -- codex-evidence/04-evidence-review.md`.

## 1 January 2027 · Day 9 milestone · Build, Review, Test, Automate and Document

The owner requested PDF text extraction with source links and buyer confirmation. Continued the unfinished branch from [Day 8](04-evidence-review.md). The internal 20 January target remains 19 calendar days away. The exact organizer cutoff remains unconfirmed.

- Completed [line review and confirmation](05-pdf-suggestions.md) using the bundled PDF.js worker, reused file bytes for multiple excerpts and indexed source lookups. Preserved manual entry and the separation between the PDF proposal and the buyer's values.
- The first run exposed a destination filter applied too broadly and a test expecting unformatted rupees. Corrected both and added a dense-page check. After the fixes, all 30 Node tests and 58 Playwright checks passed with zero failures. Type-checking and the production build passed.
- [Internal estimate](scorecard.md) moved from 42 to 43. One craft point reflects a working excerpt-to-confirmation flow with reviewable corrections. No increase for model settings, buyer evidence or deployment. See the [capability matrix](capability-matrix.md) and [model record](model-usage.md).
- Next, check more layouts and mixed payment terms, including cash, credit and deductions. The owner is handling independent validation separately. Find the change with `git log -1 --diff-filter=A --format="%h %cI %s" -- codex-evidence/05-pdf-suggestions.md`.

## 2 January 2027 · Day 10 milestone · Build, Review, Test, Automate and Document

The owner requested mixed cash, store credits, deductions and stronger PDF payment detection. The [walkthrough and evidence](06-mixed-refunds.md) cover a wrapped promise, activity table and bank statement. The sample’s linked text download asks about ₹400. Buyer validation remains with the owner.

- A combined balance and reference needed a header-aware rule. Fixed dense-page cancellation and corrected a store-credit test. The final `npm run check` passed all 30 Node tests, type-checking, the production build and all 74 Playwright checks.
- The [internal estimate](scorecard.md) remains 43/100. This strengthens existing engineering coverage. Independent validation, report generation and release evidence remain open.
- Next, verify storage capacity, privacy and recovery. The internal 20 January target is 18 calendar days away. Find the change with `git log -1 --diff-filter=A --format="%h %cI %s" -- codex-evidence/06-mixed-refunds.md`.
