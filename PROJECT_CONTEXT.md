# RefundThread

**29 December 2026 · Day 5 · Understand and Plan.** Every refund has a story. Trace yours.

A solo GeeksforGeeks × OpenAI Build with Codex entry. The owner attended on 24 December and started on 25 December 2026. The challenge specifies one month. **20 January 2027 is our internal target**. The precise cutoff on or around 24 January is unconfirmed. See the [checklist](docs/competition-checklist.md), [roadmap](docs/roadmap.md) and [Day 5 decision brief](codex-evidence/01-understand.md#day-5-decision-brief). Keep ShopLedger completely separate.

## Source of truth

The owner approved the focused scope and finalized the [name](docs/research/naming-research.md). The existing [GitHub repository](https://github.com/YogeshvariS/RefundThread) and local working folder are RefundThread. The old ProofBox location is obsolete. The authorized rename and push are complete. At audit, public main and local main matched at [d735415](https://github.com/YogeshvariS/RefundThread/commit/d735415b9d42f885c887b22a02f12b70dfadae5d). Use Git status and history for subsequent work. Keep new branches local until explicitly authorized to push.

## What we want to prove

Help an Indian online shopper turn scattered records about **one order** into a follow-up they can check. Compare one applicable INR promise against confirmed postings. Explain the inputs, show what is missing and ask a neutral question. Preserve alternate promises and require a choice. Local review must work without a bank connection, AI service, account or paid API.

The [14-product review](docs/research/competitor-analysis.md) found precedents for tracking, matching, evidence maps, citations and drafting. The testable advantage is a correct **revision**. After a separate ₹600 posting, a buyer should see a ₹1,000 difference become ₹400, understand why, and export only the updated explanation. Never treat initiation as receipt, an invoice as the promise or an unsupported observation as a fact.

## Four features in one journey

- **Conflict Detection** holds competing commitments and unclear credits for a decision.
- **Evidence Thread** lets a buyer follow a number to the relevant line and back, including two sources for one payment.
- **Verified Claims** distinguishes calculated amounts, supported facts, buyer text and unresolved questions. “Verified” describes support within selected records. It never authenticates a transaction.
- **What-If Mode** previews one temporary change. Confirm the actual record before changing any saved revision or export.

Read the [feature analysis and rule proposals](docs/research/signature-features.md), [requirements](docs/PRD.md), [journey](docs/user-flows.md), [case model](docs/data-model.md) and [architecture](docs/architecture.md). Proposed visual direction is a navy and teal review workspace with explicit text cues, a source panel and a compact mobile list. The sketches predate the new example. Review with the owner before a full interface.

## What actually runs

From the repository root, `node review.js` prints INR 1000.00 for two preselected records. `node demo.js` simulates buyer decisions for A and B and missing payment proof for C. `node --test` exercises 30 tests on the research branch, including [four new scenario checks](tests/investigation-feasibility.test.js). No install is required for these commands.

The [calculator](src/domain/reconcile.js) validates dates, integer paise and safe totals. [Case review](src/domain/review-case.js) handles decisions, duplicate warnings and citations. The one-order adapter assumes inputs were scoped correctly. It ignores extra order and destination metadata. Reference variations can hide duplicates. Block unreviewed imports. A separate [optional experiment](experiments/read-handout.cjs) exercised one digital PDF and English OCR in Node. [Measurements](docs/research/technical-feasibility.md) favour text extraction and manual correction.

There is no working browser application, case database, general upload pipeline, claim verifier, scenario isolation for export, PDF generator, CI run or deployed release. A copied test snapshot only demonstrates arithmetic. No independent user validation, trademark clearance or organizer score.

## Resume here

1. Check local date, `git status -sb`, `git log -5 --oneline`, [evidence](EVIDENCE.md), [daily report](codex-evidence/daily-log.md), [stage index](codex-evidence/01-understand.md) and [scorecard](codex-evidence/scorecard.md). Record actual model visibility separately from [recommendations](codex-evidence/model-usage.md).
2. Ask for aggregate findings if available. Owner rehearsal B and C used worked answers. Run [one unbranded volunteer exercise](docs/research/problem-validation.md), A then C, and revisit the [decision thresholds](docs/success-criteria.md). No recruitment or external contact by Codex.
3. Agree on scope, interaction and architecture. Recommended next step is a small browser trial of the existing rules, corrected inputs, one local atomic save, deletion and a discarded preview. Check desktop, phone, keyboard, privacy and error recovery. Avoid a full design system or paid service before the trial.
4. Keep [capability evidence](codex-evidence/capability-matrix.md) reproducible. Record checks, failures, fixes, limitations and the next decision. No external action follows from earlier one-off permissions.
