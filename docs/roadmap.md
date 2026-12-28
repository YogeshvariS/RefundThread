# Delivery plan

26 December 2026. Day 1 was 25 December. Internal target **20 January 2027**. The owner confirmed the 24 December workshop. Check the exact cutoff using the [checklist](competition-checklist.md). Dates below are planning ranges, not completion claims. Replan if the organizer window is earlier. Tests, review and documentation recur throughout.

| Days and dates | Lifecycle emphasis | Deliverable and exit check | Status |
| --- | --- | --- | --- |
| 1 · 25 Dec | Understand, Plan, Build, Test | Hypothetical complaint, privacy rules, deterministic two-record example, five tests | Artifacts in history. Day 2 rerun verified the baseline. |
| 2–3 · 26–27 Dec | Understand, Review, Document | [Compare alternatives](competitor-analysis.md), assess naming and feasibility, run a synthetic rehearsal and gather problem evidence | MVP approved. Day 3 work started on 26 Dec. Guided examples completed, buyer study pending. |
| 4–5 · 28–29 Dec | Plan | Short PRD, manual path and error states, source/event model, privacy boundaries, wireframes and stack experiment. Review desktop and mobile journey before full UI. | [Requirements](PRD.md), [architecture](architecture.md), [model](data-model.md) and [static sketches](user-flows.md) drafted early. Browser tooling trial pending. |
| 6–8 · 30 Dec–1 Jan | Build, Test, Automate | Reuse the tested rules for one case, manual source entry, preview, save/delete and reset. Start repeatable checks for domain regressions. | Planned |
| 9–12 · 2–5 Jan | Build, Test, Review | Bound local image and PDF processing, correct candidates and retain citations. Measure [extraction gates](research/technical-feasibility.md) on synthetic inputs. | Conditional on reliable manual path |
| 13–15 · 6–8 Jan | Build, Test | Chronology, duplicate review, partial credits, unknown and conflict states. Replay A/B/C plus correction and reload. | [Domain tests](../tests/review-case.test.js) started early. Browser integration and actual persistence still pending. |
| 16–18 · 9–11 Jan | Build, Document | Editable factual draft and evidence report. Verify sources, missing items, INR, page breaks and reset. Time the demo. | Planned |
| 19–21 · 12–14 Jan | Review, Test | Private processing, storage failure, small screens, keyboard, contrast, offline and accessibility checks. Compare with unaided workflow. | Planned |
| 22–24 · 15–17 Jan | Automate, Review, Document | Freeze features. Record actual automation runs for tests, build and browser flow, retest fixes, review dependencies and public contents. | Planned |
| 25–27 · 18–20 Jan | Ship, Document | Reproduce from a clean checkout, obtain authorization for publication, verify accessible release or URL, package evidence within form limit. Submit only with owner authorization. | Planned |
| 21–24 Jan | Contingency only | Verify receipt, correct release blockers if permitted. Never rely on the last day. | Provisional |

## Current priorities

1. Keep the approved one-order direction. Introduce [RefundThread](research/naming.md) only after the unbranded buyer task.
2. Use the [volunteer script](research/validation-plan.md) with one consenting buyer. Show A, then C. If no participants are available, keep assumptions explicit and continue reversible planning.
3. Review the [sketches](wireframes.svg) against anonymized observations. Revisit the source-link question, missing-proof wording and how to undo a link before implementing screens.
4. Select the smallest compatible browser tooling after verifying exact versions, licenses and mobile support. Save the first network and storage experiments for a bounded prototype.

If behind, drop optional extraction, reminders, visual themes and extra scenarios first. Preserve a working manual case, exact amounts, source links, clear deletion, editable explanation, report, verified automation and release evidence.
