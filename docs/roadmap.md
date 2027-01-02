# Delivery plan

**1 January 2027 · Day 9 milestone.** The owner attended the workshop on 24 December. Day 1 was 25 December. The [organizer](https://www.geeksforgeeks.org/build-with-codex-access-code#challenge) allows one month. The exact cutoff is unconfirmed. Aim for **20 January 2027**, 19 calendar days after this review. Reserve 21–23 January for contingencies. Avoid relying on 24 January.

This is a proposed solo schedule, assuming regular development time. Plan for roughly 14–17 focused days of implementation and integration with parallel feedback, tests and evidence collection. Cut scope if fewer days are available. No dates below imply that future work happened.

| Day and window | Stage | Deliverable and decision |
| --- | --- | --- |
| 1–3 · 25–27 Dec | Understand, Plan, Build, Test | Original calculator, research, synthetic cards, PRD, static sketches and case adapter. Check [actual dates](../codex-evidence/daily-log.md). Guided examples only. |
| 4 · 28 Dec | Understand, Review, Test, Document | Name finalized. [Market review](research/competitor-analysis.md), [feature choices](research/signature-features.md) and [feasibility probes](research/technical-feasibility.md) recorded. Independent buyer validation still open. |
| 5 · 29 Dec | Understand, Plan | Restored the research record and proposed a [browser trial](../codex-evidence/01-understand.md#day-5-decision-brief). The owner approved the architecture and will handle the independent [A and C exercise](research/problem-validation.md). |
| 6–9 · 30 Dec–2 Jan | Plan, Build, Test, Automate | Started on 29 Dec. The [browser trial](../codex-evidence/02-browser-trial.md) exercises the shared engine in both builds, atomic save, recovery, deletion and reset. On 30 Dec the [manual workspace](../codex-evidence/03-manual-cases.md) added order entry, credit review, search, filters and management. On 31 Dec the [evidence review](../codex-evidence/04-evidence-review.md) brought forward the checklist, choice of seller promise, matching payment references and bounded image or PDF preview. On 1 Jan the [PDF reader](../codex-evidence/05-pdf-suggestions.md) added selected-page text, line highlights and explicit confirmation. Physical phone and CI verification remain open. |
| 10–12 · 3–5 Jan | Build, Review | On 2 Jan the [Day 10 checks](../codex-evidence/06-mixed-refunds.md) added aligned tables, wrapped statements and explicit buyer decisions for mixed refunds. Next, stress local storage capacity, recovery and privacy. No OCR dependency for the demo. |
| 13–16 · 6–9 Jan | Build, Test | Extend one temporary scenario to manual cases. Recheck the timeline, conflict decisions and missing-proof checklist. Confirm E07 only after review. Require exactly 100000 → 40000 paise with a clean rollback. |
| 17–19 · 10–12 Jan | Build, Test, Document | Template claims, buyer edits, invalidation, copy controls, report preview and PDF download. Check supporting pages, updated amount, removed records and mixed destinations. |
| 20–21 · 13–14 Jan | Review, Test | Exercise all three demos, case search and status if ready. Phone, keyboard, accessibility, network, storage failure and paired buyer checks. Freeze new features. |
| 22–24 · 15–17 Jan | Test, Review, Automate | Fix and retest release blockers. Reproduce test, build, browser smoke and citation checks. Check licensing, clean install, documentation links and public content. Capture actual run IDs and outcomes. |
| 25 · 18 Jan | Ship | Prepare a runnable release with setup instructions. With permission publish a tested release or static HTTPS build. Verify from a clean device and retain rollback instructions. |
| 26–27 · 19–20 Jan | Document, Ship | Verify the [checklist](competition-checklist.md), public revision and release, create one evidence file within the form limit, open it and review with the owner. Submission requires separate explicit approval. |
| 21–23 Jan | Contingency | Confirm receipt if submitted, fix critical failures if permitted and verify any revised cutoff. |

## Cut order and safeguards

Skip general graph editing, paid AI, inbox sync, advanced OCR, redaction, reminders and PWA installation first. Keep the simple source list, one temporary comparison, usable manual inputs, correct money, explicit confirmation, current cited export, clear deletion and release evidence. If direct PDF download slips, evaluate print-to-PDF with the owner and label the limitation.

Favor one repeatable check for arithmetic, citations and preview isolation over several custom skills that duplicate tests. Consider an evidence auditor when repeated link or claim checks justify it. Defer scheduling until an approved recurring job has a measurable purpose. Use focused branches and review actual diffs. External pushes, PRs, deployments, contact and submission each need authorization.
