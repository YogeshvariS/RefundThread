# RefundThread · One-order refund review

**Plan, 26 December 2026.** The owner approved the [focused scope](problem-statement.md). The buyer study is pending. This document defines what the product should do. See the [current implementation](../README.md) for what runs.

## Outcome

An Indian online shopper can explain a refund discrepancy in under two minutes using only records they choose. They can show how much the seller promised, how much they can confirm as posted, which records support each figure and what still needs clarification. The time target is a hypothesis. Test it against a calculator and a folder using the [study protocol](research/validation-plan.md).

## First release

| Priority | Buyer action | Acceptance check |
| --- | --- | --- |
| 1 | Open a synthetic case or start an empty one | The demo works without an account or API key. Reset affects only the demo. The empty case asks for a promise and posted credit. |
| 2 | Review a dated INR amount beside its source | Show the source label and exact location. Manual entry works without OCR. The buyer can correct, confirm or exclude the record. Unsupported money and impossible dates cannot enter the sum. |
| 3 | Resolve repeated records | Two records for the same reference block the figure until reviewed. A single payment can cite both. Equal amounts with distinct confirmed references count separately. Do not merge automatically. |
| 4 | Explain the result | Sort events by calendar day. Count one confirmed promise and confirmed posted credits. Show purchase and initiation as context. Show missing proof or conflicts in words and withhold the difference. A negative value means credits exceed the promise. |
| 5 | Correct or remove evidence | Recompute from the current case. If a surviving event loses support, require reconfirmation. Disable stale generated statements and preserve user edits for review. |
| 6 | Prepare a follow-up | Preview a neutral editable message, timeline, source index and open questions. Every generated amount links to its inputs. Let the buyer review the report before exporting. Never send it automatically. |
| 7 | Save and delete locally | A failed save is visible. Reopen a saved case with citations intact. Deletion removes associated source data. Warn that downloaded copies are separate. |

## Day 4 scope proposal for owner review

Start from the [four connected features](research/signature-features.md). A case has a title, seller, order, description, purchase context and buyer-controlled status. Create, edit, reopen and delete locally. Add a compact searchable list with status filters after the single-case path. Keep the resettable fictional demo in a distinct namespace.

Support manual notes and bounded PDF and image previews with stable references. Prefer PDF text suggestions. Keep unreviewed fields, ambiguous dates and failed extractions out of totals. Record cash, store credit and agreed deductions separately. Require explicit terms and a destination match before comparing like amounts. In a mixed or ambiguous arrangement show separate entries and request review. Never subtract a fee twice.

A report should include a short cover and summary, order context, dated timeline, calculation, conflicts, missing proof, editable request, source index and page numbers. Default to references only. Preview and explicitly select any permitted attachments. Do not promise automatic redaction or filing. The [planned walkthrough](problem-statement.md) requires all dependent views to refresh after a confirmed ₹600 posting. The separate full-settlement test starts from the same initial difference.

## Tests that matter

Use the [fictional records](research/buyer-cards.md) as examples, separately from the participant exercise.

| Situation | Required observation |
| --- | --- |
| A before review | A1 and A4 both cite A15. Identify both entries. Withhold the comparison. |
| A after linking | Count 399900 paise once with both citations. A3 minus that payment gives 100000 paise for review. A5 does not settle it. |
| B after linking | Use B5, not the 350000 paise invoice. B2 and B4 together support one 260000 paise credit. Difference 60000 paise. |
| C | C2 and C3 provide no posted credit. Payment confirmation missing. No numeric difference. |
| E05 and E06 with E07 previewed | Show 40000 paise in the preview only. Discard and reload with 100000 paise still confirmed. |
| E07 confirmed from its source | Show 459900 paise received and 40000 paise for review. Cite E05, E06 and E07. |
| A with an additional distinct, confirmed 100000 paise credit | Show zero. Retire the previous request for clarification. |
| Two conflicting promises, earlier credit, unresolved candidate or invalid record | Explain what needs review. Do not select a winner or show an unsupported balance. |

## Boundaries

One order, INR only, one effective promise. Avoid multi-order allocation, exchange rates, automated filing, legal judgments, inbox or bank connections and cloud sync. Defer OCR until it improves on manual entry under the [technical gates](research/technical-feasibility.md). Maintain a keyboard path, visible focus and text explanations independent of colour. Test a 360 px viewport and a physical phone before release.

Next decisions depend on buyer observations. Look for time spent matching credits versus locating documents, misunderstandings about “initiated” and signs that a folder already suffices. See [success criteria](success-criteria.md).
