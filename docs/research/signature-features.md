# Four features, one decision

**28 December 2026 · Design recommendation.** Can the buyer explain which records change a follow-up? Build one shared review screen and a report preview. One confirmed revision drives every real output. A temporary scenario may be compared beside it. Do not maintain independent financial state per view.

## Priority and cost

Solo estimates assume a working case editor and source viewer. They include focused tests, exclude imports, PDF layout and release work, and partly overlap. The [competitor matrix](competitor-analysis.md) covers provider claims. The [scorecard](../../codex-evidence/scorecard.md) defines the judging categories. Evidence below is a plan until demonstrated.

| Feature | Buyer benefit and overlap | Simplest useful version, difficulty and maintenance | Demo moment and judging evidence |
| --- | --- | --- | --- |
| Conflict Detection | Prevents choosing the largest promise or counting one credit twice. Agensi handles ambiguous credits and Continua compares competing accounts. | High feasibility, medium risk, 1–1½ days. Map existing issues to named, testable explanations. Maintain rule fixtures. No free-text inference. | Two messages block a total until the buyer selects the applicable promise. Preserve the rejected source. Craft and lifecycle through regression tests. |
| Evidence Thread | Explains why two documents produce one payment. Casefleet links sources and Bloodhound advertises a graph. | High feasibility, medium UX risk, 1½–2 days. Use ordered HTML rows with labeled relationships and a source drawer. Maintain focus order and stable links. | Select ₹3,999 and open both matching records. Capability fit, originality and craft through keyboard and phone review. |
| Verified Claims | Helps the buyer avoid sending a stale accusation. TraceFolio already cites facts and conflicts. | Medium feasibility, high correctness risk, 2–3 days. Generate a small set of typed sentences, retain edited prose as buyer text and recheck before export. Maintain version and dependency tests. | Change a value and watch the sentence lose support. Lifecycle, model discipline and craft through review of invalidation rules and exported text. |
| What-If Mode | Lets buyers explore a later credit or exclusion safely. Running balances already exist. Cross-view rollback is the test. | Medium feasibility, high isolation risk, 1–2 days. One disposable overlay with compare, discard and explicit review. Keep undo history out of scope. Maintain separation tests. | Preview ₹400 alongside the confirmed ₹1,000. Commit a reviewed posting to change the real draft. Originality and craft through a reproducible before/after test. |

## Decision contract

1. A source has a stable case-scoped ID and a page, line or region. An event has a separate ID, date, currency, paise, kind, decision, supporting locators and an optional reference. Require an explicit match to the order and a payment destination before admitting imported records. Those last two checks are proposed extensions. Keep undated, ambiguous and nonmonetary evidence visible outside the calculation.
2. Run [reviewCase](../../src/domain/review-case.js) once per revision. If pending, conflicting or missing, render the reason and required decision. A difference is a comparison of selected records. It cannot establish misconduct or an amount owed.
3. Derive the ordered evidence list, findings and claim inputs from that result. A credit may have several citations. A citation must open its own source and exact location. Keep order context separate from arithmetic. Label links “supports”, “same payment”, “alternative promise” and “used in calculation”.
4. A generated claim stores its type, exact displayed values, supporting event IDs and locators, revision and wording. Mark it supported, calculated, conflicting, missing or in review. Buyer edits become attributed, unverified text immediately. Regenerate on source edits, deletion, exclusion, relinking or reconfirmation. Preserve separate notes and flag them for review. A valid reference alone never proves that the text is true.
5. For a preview, copy structured decisions only, apply a temporary change, and calculate in a separate scope. Mark all preview amounts and draft changes “Hypothetical”. Do not save the overlay, copy a message from it or pass it to an exporter. Discard on base revision change. Applying a change requires checking the real source and confirming it. Recompute from the newly saved case. Revalidate every source and revision immediately before generating a fresh file. A previously downloaded file cannot be recalled.

## Rule proposals and tests

Proposed IDs are stable design references. The existing engine returns the issue strings below. Every finding should include the rows and locators that caused it. A missing source gets an open question, never an invented citation.

| Rule and input | Trigger, classification and action | Smallest decisive check |
| --- | --- | --- |
| R001 promise and postings | Positive difference with complete reviewed inputs → numerical difference. Ask for the remaining reference. Zero closes the question. | ₹4,999 less ₹3,999 then ₹600 gives ₹1,000 then ₹400. An extra ₹400 closes it. |
| R002 messages | Multiple active promises → review both dates, amounts and scope. Never prefer the newest automatically. | Existing `conflicting-promises` blocks even equal amounts. Separate repeated statements from incompatible versions in the explanation. |
| R003 posting refs | Repeated reference → possible duplicate. Compare each source before linking. | Same reference and different amount must block linking. A linked pair counts once. |
| R004 payment proof | No confirmed posted credit → missing. Request confirmation. | An initiation alone produces no numeric balance. |
| R005 order IDs | Different or unreadable order → confirm or exclude before admission. | A different order with the same amount must never reduce this difference. Proposed. |
| R006 dates | Credit before applicable promise → review chronology. | Test earlier, same day and impossible calendar date separately. |
| R007 destination | Cash, store credit, deduction or destination ambiguity → separate and clarify terms. | A voucher and an unagreed fee cannot reduce a bank-only difference. Proposed. |
| R008 draft | Changed text, revision or missing support → invalidate claim and block stale export. | Edit one digit, remove support and reload. The old sentence must never retain a badge. Proposed. |
| R009 locators | Shared line or likely duplicate despite incomplete references → ask buyer. | Two corroborating files versus two genuine equal credits on distinct lines. Changed dates and references can evade the heuristic. |
| R010 totals | Negative difference → excess for review. Verify allocation. | One paisa over retains its sign, no demand for repayment. |

## Failure tests beyond the calculator

- **Thread.** Two documents, one credit and a second credit from another line. Traverse in both directions with keyboard and at 360 px. Require exact locations, focus return and text labels independent of colour. Delete one source and verify that no link opens a different item.
- **Claims.** The calculated sentence cites the promise and every counted posting. Remove the only posting and require missing proof instead of ₹0. Delete a supporting image, relink, change ₹400 to ₹4,000 manually and retry export with an older revision. Verify the PDF text, page locators and absence of stale text.
- **Scenario.** Compare, discard, reopen, save failure, concurrent base edit, correction and reload. Assert identical real data on discard, no hypothetical IDs in saved data or exports, and just one new credit after confirmation. A pending event in the real case blocks a definitive total. A hypothetical event never enters that case.
- **Conflict.** Show two incompatible dated messages side by side. Preserve the unselected message and decision reason. An amended promise may postdate a genuine payment, so ask for review. A missing pickup receipt is a checklist item only when a return was expected.

## Design choice

Start with an ordered list of connected events and a side-by-side source view, stacked on phones. A simple diagram can mirror the same links. [React Flow](https://github.com/xyflow/xyflow) offers [keyboard navigation and ARIA descriptions](https://reactflow.dev/learn/advanced-use/accessibility) but adds layout, selection, focus and [rendering concerns](https://reactflow.dev/learn/advanced-use/performance). Budget another 1–2 days only if testing reveals a navigation problem the list cannot solve. No graph database. Verify a viewer cannot accidentally edit evidence by dragging or pressing Delete.
